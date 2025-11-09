const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const logger = require('../utils/logger');
const Razorpay = require('razorpay');

// Get user orders
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const filter = { user: req.user._id };
    if (status) filter.orderStatus = status;

    const orders = await Order.find(filter)
      .populate('items.product', 'name images price')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalOrders: total
      }
    });
  } catch (error) {
    logger.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images price')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error('Get order by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
};

// Create new order
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, billingAddress, paymentMethod, notes, coupon, orderId, amount, currency, name, email, phone, address } = req.body;

    // Validate items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product.id);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.product.id} not found`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is out of stock or insufficient quantity`
        });
      }

      const itemTotal = product.selling_price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.display_name,
        price: product.selling_price,
        quantity: item.quantity,
        customization: item.customization || {},
        image: product.image
      });

      // Update product stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Apply coupon discount if provided
    let discountAmount = 0;
    let couponData = null;
    if (coupon) {
      const couponDoc = await Coupon.findOne({ code: coupon.toUpperCase() });

      if (!couponDoc) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coupon code'
        });
      }

      // Validate coupon
      const now = new Date();
      if (!couponDoc.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Coupon is not active'
        });
      }

      if (now < couponDoc.validFrom || now > couponDoc.validUntil) {
        return res.status(400).json({
          success: false,
          message: 'Coupon has expired or is not yet valid'
        });
      }

      if (totalAmount < couponDoc.minimumPurchase) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase of ₹${couponDoc.minimumPurchase} required`
        });
      }

      if (couponDoc.usageLimit && couponDoc.usageCount >= couponDoc.usageLimit) {
        return res.status(400).json({
          success: false,
          message: 'Coupon usage limit exceeded'
        });
      }

      // Check user usage limit
      const userUsage = await Order.countDocuments({
        user: req.user._id,
        coupon: couponDoc._id
      });

      if (userUsage >= couponDoc.userLimit) {
        return res.status(400).json({
          success: false,
          message: 'You have already used this coupon the maximum allowed times'
        });
      }

      // Calculate discount
      if (couponDoc.discountType === 'percentage') {
        discountAmount = (totalAmount * couponDoc.discountValue) / 100;
        if (couponDoc.maximumDiscount && discountAmount > couponDoc.maximumDiscount) {
          discountAmount = couponDoc.maximumDiscount;
        }
      } else {
        discountAmount = couponDoc.discountValue;
      }

      totalAmount -= discountAmount;
      couponData = couponDoc._id;

      // Increment usage count
      couponDoc.usageCount += 1;
      await couponDoc.save();
    }

    // Create Razorpay order if payment method is razorpay
    let razorpayOrderId = null;
    if (paymentMethod === 'razorpay') {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100), // Convert to paisa
        currency: 'INR',
        receipt: orderId,
      });

      razorpayOrderId = razorpayOrder.id;
    }

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress: {
        name: address.name,
        street: address.street,
        city: address.city,
        state: address.state,
        zipCode: address.zipCode,
        country: address.country,
        phone: address.phone
      },
      billingAddress: billingAddress || {
        name: address.name,
        street: address.street,
        city: address.city,
        state: address.state,
        zipCode: address.zipCode,
        country: address.country,
        phone: address.phone
      },
      paymentMethod,
      paymentInfo: {
        razorpayOrderId: razorpayOrderId
      },
      notes,
      coupon: couponData,
      discountAmount
    });

    await order.save();

    logger.info(`New order created: ${order._id} by user ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
      orderId: order._id,
      razorpayOrderId: razorpayOrderId
    });
  } catch (error) {
    logger.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
};

// Update order status (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, trackingNumber } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus, trackingNumber },
      { new: true, runValidators: true }
    ).populate('items.product', 'name');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    logger.info(`Order ${order._id} status updated to ${orderStatus}`);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status'
    });
  }
};

// Create Razorpay order
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount * 100, // Razorpay expects amount in paisa
      currency,
      receipt,
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    logger.error('Create Razorpay order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order'
    });
  }
};

// Verify Razorpay payment
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = require('crypto')
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      // Update order status to paid
      const order = await Order.findOneAndUpdate(
        { 'paymentInfo.razorpayOrderId': razorpay_order_id },
        {
          'paymentInfo.paymentId': razorpay_payment_id,
          'paymentInfo.signature': razorpay_signature,
          paymentStatus: 'paid',
          orderStatus: 'confirmed'
        },
        { new: true }
      );

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      logger.info(`Payment verified for order ${order._id}`);

      res.json({
        success: true,
        message: 'Payment verified successfully',
        orderId: order._id
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }
  } catch (error) {
    logger.error('Verify Razorpay payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed'
    });
  }
};

// Get all orders (Admin only)
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, user } = req.query;

    const filter = {};
    if (status) filter.orderStatus = status;
    if (user) filter.user = user;

    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalOrders: total
      }
    });
  } catch (error) {
    logger.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

module.exports = {
  getUserOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getAllOrders,
  createRazorpayOrder,
  verifyRazorpayPayment
};