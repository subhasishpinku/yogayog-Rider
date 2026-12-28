import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Platform, ToastAndroid } from 'react-native';

import axiosInstance from './axiosInstance';
import navigationStrings from '../constants/navigationStrings';

const HomeContext = createContext(null);
const LIVE_LOCATION_ORDER_ID_KEY = 'YOGAYOG_LIVE_LOCATION_ORDER_ID';
const LIVE_LOCATION_FLAG_KEY = 'YOGAYOG_LIVE_LOCATION_FLAG';

const showErrorToast = (error, fallbackMessage = 'Something went wrong.') => {
  const message = error?.response?.data?.message || error?.message || fallbackMessage;

  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.LONG);
  } else {
    Alert.alert('Error', message);
  }
};

const resolveRiderAssetUrl = (assetPath) => {
  if (!assetPath) {
    return null;
  }

  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }

  const apiBaseUrl = axiosInstance.defaults.baseURL || '';
  const publicBaseUrl = apiBaseUrl.replace(/api\/?$/, '');
  return `${publicBaseUrl.replace(/\/$/, '')}/${String(assetPath).replace(/^\/+/, '')}`;
};

const normalizeRiderProfile = (rider) => (
  rider
    ? {
        ...rider,
        profile_picture: resolveRiderAssetUrl(rider.profile_picture),
        profile_image_url: resolveRiderAssetUrl(
          rider.profile_picture || rider.photo || rider.aadhar_file
        ),
      }
    : null
);

export const HomeProvider = ({ children, navigationRef }) => {
  const [riderOrders, setRiderOrders] = useState([]);
  const [riderProfile, setRiderProfile] = useState(null);
  const [riderStats, setRiderStats] = useState(null);
  const [riderOnlineStatus, setRiderOnlineStatus] = useState(false);
  const [riderDocuments, setRiderDocuments] = useState([]);
  const [nonDeliveryReasons, setNonDeliveryReasons] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [todayDelivered, setTodayDelivered] = useState(0);
  const [earningsByPeriod, setEarningsByPeriod] = useState({
    today: null,
    week: null,
    month: null,
    year: null,
  });

  const redirectToLogin = useCallback(() => {
    const navigate = () => {
      if (navigationRef?.isReady?.()) {
        navigationRef.navigate(navigationStrings.LOGINSCREEN);
        return true;
      }
      return false;
    };

    if (navigate()) return;
    [250, 500, 1000].forEach((delay) => setTimeout(navigate, delay));
  }, [navigationRef]);

  useEffect(() => {
    AsyncStorage.getItem('riderAvailability')
      .then((savedAvailability) => {
        if (savedAvailability) {
          setRiderOnlineStatus(savedAvailability === 'online');
        }
      })
      .catch(() => {});
  }, []);

  const fetchRiderOrders = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      console.log('[HomeContext] auth token:', token ? `present (...${token.slice(-6)})` : 'missing');

      if (!token) {
        redirectToLogin();
        return [];
      }

      const response = await axiosInstance.get('rider/orders', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/orders response:', response.data);

  

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load rider orders.');
      }

      const orders = Array.isArray(response.data.orders) ? response.data.orders : [];
      console.log('[HomeContext] rider/orders parsed orders:', orders);

      const activeOrder = orders.find((order) => {
        const orderStatus = String(
          order?.flag || order?.status || order?.status_text || order?.order_status || ''
        ).toLowerCase().replace(/[\s-]+/g, '_');
        return ['start', 'on_the_way'].includes(orderStatus);
      });
      const activeOrderId = activeOrder?.id || activeOrder?.order_id || activeOrder?.order_pk_id;

      if (activeOrderId) {
        const activeFlag = String(
          activeOrder.flag || activeOrder.status || activeOrder.status_text || activeOrder.order_status
        ).toLowerCase().replace(/[\s-]+/g, '_');
        await AsyncStorage.multiSet([
          [LIVE_LOCATION_ORDER_ID_KEY, String(activeOrderId)],
          [LIVE_LOCATION_FLAG_KEY, activeFlag],
        ]);
        console.log('[HomeContext] active order stored for live location:', {
          orderId: activeOrderId,
          flag: activeFlag,
        });
      } else {
        await AsyncStorage.multiRemove([LIVE_LOCATION_ORDER_ID_KEY, LIVE_LOCATION_FLAG_KEY]);
        console.log('[HomeContext] no active order found; live location state cleared');
      }

      setRiderOrders(orders);
      return orders;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/orders error:',
      //   error.response?.data || error.message
      // );
    const errorMessage = String(
      error.response?.data?.message || error.message || ''
    ).toLowerCase();
    if (errorMessage.includes('invalid token')) {
      await AsyncStorage.clear();
        redirectToLogin();
        setRiderOrders([]);
        return [];
      }
      throw error;
    }
  }, [redirectToLogin]);

  const fetchRiderOrderById = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required to load order details.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/order-by-id', {
        params: { order_id: orderId },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load order details.');
      }

      console.log('[HomeContext] rider/order-by-id response:', response.data);
      return response.data.order || null;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/order-by-id error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderOrderPaymentDetails = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required to load payment details.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/get-order-payment-details', {
        params: { order_id: orderId },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load payment details.');
      }

      return response.data.order || null;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/get-order-payment-details error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderWalletLedger = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/wallet-ledger', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/wallet-ledger response:', response.data);

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load wallet ledger.');
      }

      return Array.isArray(response.data.wallet_transactions)
        ? response.data.wallet_transactions
        : [];
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/wallet-ledger error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderCodLedger = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/cod-ledger', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load COD ledger.');
      }

      return response.data?.data || {};
    } catch (error) {
      throw error;
    }
  }, []);

  const submitRiderCod = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/submit-cod', {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/submit-cod response:', response.data);

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to submit COD records.');
      }

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/submit-cod error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderWalletBalance = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/wallet-balance', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load wallet balance.');
      }

      const balance = Number(response.data?.wallet_balance || 0);
      setWalletBalance(balance);
      return balance;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/wallet-balance error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const makeRiderWithdrawalRequest = useCallback(async (amount) => {
    const withdrawalAmount = Number(amount);

    if (!Number.isFinite(withdrawalAmount) || withdrawalAmount <= 0) {
      throw new Error('A valid withdrawal amount is required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/make-withdrawal-request', null, {
        params: { amount: withdrawalAmount },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to submit withdrawal request.');
      }

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/make-withdrawal-request error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const collectRiderCod = useCallback(async (orderId, signatureImage) => {
    if (!orderId) {
      throw new Error('Order ID is required to collect COD.');
    }

    if (!signatureImage) {
      throw new Error('Customer signature is required to collect COD.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      let signatureUri = signatureImage;

      if (String(signatureImage).startsWith('data:image/')) {
        const [, base64Data] = String(signatureImage).split(',');
        signatureUri = `${FileSystem.cacheDirectory}customer-signature-${Date.now()}.png`;
        await FileSystem.writeAsStringAsync(signatureUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }

      const formData = new FormData();
      formData.append('signature_image', {
        uri: signatureUri,
        name: 'customer-signature.png',
        type: 'image/png',
      });

      const response = await axiosInstance.post('rider/collect-cod', formData, {
        params: { order_id: orderId },
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to collect COD.');
      }

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/collect-cod error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const createRiderBillDeskPayment = useCallback(async ({ orderMasterId, userId, amount }) => {
    const normalizedAmount = Number(amount);

    if (!orderMasterId || !userId || !Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      throw new Error('Order, rider, and a valid payment amount are required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const storedUserValue = await AsyncStorage.getItem('authUser');
      const storedUser = storedUserValue ? JSON.parse(storedUserValue) : {};
      const resolvedUserId = userId || storedUser.id || storedUser.user_id || storedUser.userId;

      if (!resolvedUserId) {
        throw new Error('Rider user ID is missing.');
      }

      const response = await axiosInstance.post('rider/payment/create-agent', {
        customerId: orderMasterId,
        orderMasterId,
        userId: resolvedUserId,
        amount: normalizedAmount,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/payment/create-agent response:', response.data);

      const gatewayResponse = response.data?.gatewayResponse || response.data?.data;
      if (response.data?.success !== true || !gatewayResponse?.links) {
        throw new Error(response.data?.message || 'Unable to create BillDesk payment.');
      }

      return { ...response.data, data: gatewayResponse };
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/create-payment error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const rechargeRiderWallet = useCallback(async ({ amount }) => {
    const token = await AsyncStorage.getItem('authToken');
    //ei amout ta hart code rakhlam ekhun pore chge korbo
    const rechargeAmount = Number("10000");
    console.log('[Booking API] POST rider/recharge-wallet request:', { amount: rechargeAmount });
    const response = await axiosInstance.post('rider/recharge-wallet', null, {
      params: { amount: rechargeAmount },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Booking API] POST rider/recharge-wallet response:', response.status, response.data);
    if (!response.data?.success) throw new Error(response.data?.message || 'Unable to recharge wallet.');
    return response.data;
  }, []);

  const fetchRiderEarnings = useCallback(async (period = 'today') => {
    const normalizedPeriod = String(period).toLowerCase();
    const endpointByPeriod = {
      today: 'rider/today-earnings',
      week: 'rider/weekly-earnings',
      month: 'rider/monthly-earnings',
      year: 'rider/yearly-earnings',
    };
    const endpoint = endpointByPeriod[normalizedPeriod];

    if (!endpoint) {
      throw new Error('Invalid earnings period. Use today, week, month, or year.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      console.log('[HomeContext] earnings request:', {
        period: normalizedPeriod,
        endpoint,
        authToken: token ? `present (...${token.slice(-6)})` : 'missing',
      });
      console.log(`[HomeContext] ${endpoint} request headers:`, token ? { Authorization: `Bearer) ${token}` } : undefined);
      const response = await axiosInstance.get(endpoint, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log(`[HomeContext] ${endpoint} response:`, response.data);

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load earnings.');
      }

      const summary = response.data?.data || {};
      const normalizedSummary = {
        ...summary,
        total_orders: Number(summary.total_orders || 0),
        total_cod_amount: Number(summary.total_cod_amount || 0),
        total_earnings: Number(summary.total_earnings || 0),
      };

      console.log(`[HomeContext] ${normalizedPeriod} normalized summary:`, normalizedSummary);

      setEarningsByPeriod((previous) => ({
        ...previous,
        [normalizedPeriod]: normalizedSummary,
      }));

      if (normalizedPeriod === 'today') {
        setTodayEarnings(normalizedSummary.total_earnings);
        setTodayDelivered(normalizedSummary.total_orders);
      }

      return normalizedSummary;
    } catch (error) {
      // console.error(
      //   `[HomeContext] ${endpoint} error:`,
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderTodaysEarnings = useCallback(
    () => fetchRiderEarnings('today'),
    [fetchRiderEarnings]
  );

  const fetchBookingLocations = useCallback(async (serviceId = 1, customerId = null, type = null) => {
    const token = await AsyncStorage.getItem('authToken');
    const params = { service_id: serviceId };
    if (customerId !== null && customerId !== undefined && String(customerId).trim()) {
      params.customer_id = Number(customerId) || String(customerId);
    }
    if (type) params.type = type;
    const endpoint = params.customer_id ? 'rider/customer-locations' : 'locations';
    console.log(`[Booking API] GET ${endpoint} request:`, params);
    const response = await axiosInstance.get(endpoint, { params, headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log(`[Booking API] GET ${endpoint} response:`, response.status, response.data);
    if (!response.data?.success || !Array.isArray(response.data?.addresses)) {
      throw new Error(response.data?.message || 'Unable to load saved locations.');
    }
    return response.data.addresses;
  }, []);

  const fetchAgentBookings = useCallback(async () => {
    const token = await AsyncStorage.getItem('authToken');
    console.log('[Booking API] GET rider/bookings/agent request');
    const response = await axiosInstance.get('rider/bookings/agent', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Booking API] GET rider/bookings/agent response:', response.status, response.data);
    if (!response.data?.success) throw new Error(response.data?.message || 'Unable to load bookings.');
    const data = response.data?.data || {};
    return data.orders_to_display || data.upcoming_orders || data.orders || [];
  }, []);

  const fetchCustomerDetailsByMobile = useCallback(async (mobile) => {
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanMobile)) {
      throw new Error('Please enter a valid 10-digit phone number.');
    }

    const token = await AsyncStorage.getItem('authToken');
    console.log('[Customer API] GET rider/get-customer-details request:', { mobile: cleanMobile });
    const response = await axiosInstance.get('rider/get-customer-details', {
      params: { mobile: cleanMobile },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Customer API] GET rider/get-customer-details response:', response.status, response.data);

    if (!response.data?.success || !response.data?.customer) {
      throw new Error(response.data?.message || 'Customer details not found.');
    }

    const customer = response.data.customer;
    await AsyncStorage.multiSet([
      ['bookingCustomer', JSON.stringify(customer)],
      ['bookingCustomerId', String(customer.id ?? '')],
      ['customerId', String(customer.id ?? '')],
      ['bookingCustomerMainId', String(customer.main_id ?? '')],
      ['bookingCustomerMobile', String(customer.mobile ?? cleanMobile)],
      ['bookingCustomerPaymentMode', String(customer.payment_mode ?? '')],
      ['paymentMode', String(customer.payment_mode ?? '')],
    ]);
    console.log('[Customer API] payment_mode stored:', customer.payment_mode);
    return customer;
  }, []);

  const registerBookingCustomer = useCallback(async (payload) => {
    const token = await AsyncStorage.getItem('authToken');
    console.log('[Customer API] POST rider/customer-register payload:', payload);
    const response = await axiosInstance.post('rider/customer-register', payload, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Customer API] POST rider/customer-register response:', response.status, response.data);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Unable to register customer.');
    }
    const rawCustomer = response.data?.customer || response.data?.data?.customer || response.data?.data || {};
    const customer = {
      ...rawCustomer,
      id: rawCustomer.id ?? rawCustomer.customer_id ?? response.data?.customer_id ?? response.data?.data?.customer_id,
    };
    // customer-register returns only success/message in some deployments.
    // Fetch the newly created customer so the next screen gets its ID.
    if (!customer.id) {
      return fetchCustomerDetailsByMobile(payload.mobile);
    }
    await AsyncStorage.multiSet([
      ['bookingCustomer', JSON.stringify(customer)],
      ['bookingCustomerId', String(customer.id)],
      ['customerId', String(customer.id)],
      ['bookingCustomerMainId', String(customer.main_id ?? '')],
      ['bookingCustomerMobile', String(customer.mobile ?? payload.mobile ?? '')],
      ['bookingCustomerPaymentMode', String(customer.payment_mode ?? payload.payment_mode ?? '')],
      ['paymentMode', String(customer.payment_mode ?? payload.payment_mode ?? '')],
    ]);
    return customer;
  }, [fetchCustomerDetailsByMobile]);

  const checkBookingPincode = useCallback(async (pincode) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await axiosInstance.get('check/pincode-serviceability', {
      params: { pincode },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Booking API] GET pincode-serviceability response:', response.status, response.data);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Unable to check pincode serviceability.');
    }
    return response.data;
  }, []);

  const saveBookingLocation = useCallback(async ({ type, payload }) => {
    const endpoint = type === 'drop'
      ? 'rider/customer-locations/drop'
      : 'rider/customer-locations/pickup';
    const token = await AsyncStorage.getItem('authToken');
    console.log(`[Booking API] POST ${endpoint} request payload:`, payload);
    const response = await axiosInstance.post(endpoint, payload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log(`[Booking API] POST ${endpoint} response:`, response.status, response.data);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Unable to save location.');
    }
    return response.data;
  }, []);

  const fetchBookingRates = useCallback(async (payload, customerId = null) => {
    const token = await AsyncStorage.getItem('authToken');
    const requestPayload = { ...payload };
    if (customerId !== null && customerId !== undefined && String(customerId).trim()) {
      requestPayload.customer_id = Number(customerId) || String(customerId);
    }
    const endpoint = requestPayload.customer_id ? 'rider/customer-rates' : 'rates';
    console.log(`[Booking API] POST ${endpoint} request payload:`, requestPayload);
    const response = await axiosInstance.post(endpoint, requestPayload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log(`[Booking API] POST ${endpoint} response:`, response.status, response.data);
    if (!response.data?.success || !Array.isArray(response.data?.rates)) {
      throw new Error(response.data?.message || 'Unable to calculate delivery rates.');
    }
    return response.data;
  }, []);

  const createBookingOrder = useCallback(async (payload) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await axiosInstance.post('rider/order/create/agent', payload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] POST rider/order/create/agent payload:', payload);
    console.log('[Booking API] POST rider/order/create/agent response:', response.status, response.data);
    if (!response.data?.success || !response.data?.order) {
      throw new Error(response.data?.message || 'Unable to create booking.');
    }
    return response.data;
  }, []);

  const createPostpaidBookingOrder = useCallback(async (payload) => {
    const token = await AsyncStorage.getItem('authToken');
    const postpaidPayload = { ...payload, order_type: payload?.order_type || 'international_export', service_id: payload?.service_id ?? 7, sub_service_id: payload?.sub_service_id ?? 9 };
    delete postpaidPayload.payment_method;
    delete postpaidPayload.payment_mode;
    delete postpaidPayload.price;
    delete postpaidPayload.amount;
    console.log('[Booking API] POST rider/order/create-postpaid/agent payload:', postpaidPayload);
    const response = await axiosInstance.post('rider/order/create-postpaid/agent', postpaidPayload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] POST rider/order/create-postpaid/agent response:', response.status, response.data);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Unable to create post-paid booking.');
    }
    return response.data;
  }, []);

  const createPostpaidBookingOrderDirect = useCallback(async (payload) => {
    const token = await AsyncStorage.getItem('authToken');
    console.log('[Booking API] POST rider/order/create-postpaid/agent payload:', payload);
    const response = await axiosInstance.post('rider/order/create-postpaid/agent', payload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] POST rider/order/create-postpaid/agent response:', response.status, response.data);
    if (!response.data?.success) throw new Error(response.data?.message || 'Unable to create post-paid booking.');
    return response.data;
  }, []);

  const createBookingPayment = useCallback(async (payload) => {
    const token = await AsyncStorage.getItem('authToken');
    console.log('[Booking API] POST rider/payment/create-agent request payload:', payload);
    const response = await axiosInstance.post('rider/payment/create-agent', payload, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] POST rider/payment/create-agent response:', response.status, response.data);
    if (response.data?.success === false) throw new Error(response.data?.message || 'Unable to initialize payment.');
    return response.data;
  }, []);

  const fetchBookingInvoices = useCallback(async (orderId, customerId = null) => {
    const token = await AsyncStorage.getItem('authToken');
    const params = {};
    if (orderId) params.order_id = orderId;
    if (customerId !== null && customerId !== undefined && String(customerId).trim()) {
      params.customer_id = Number(customerId) || String(customerId);
    }
    const response = await axiosInstance.get('rider/orders/invoices', {
      params: Object.keys(params).length ? params : undefined,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    console.log('[Booking API] GET rider/orders/invoices request:', params);
    console.log('[Booking API] GET rider/orders/invoices response:', response.status, response.data);
    if (response.data?.success === false) throw new Error(response.data?.message || 'Unable to load invoice details.');
    const data = response.data?.data;
    return response.data?.invoices || (Array.isArray(data?.orders) ? data.orders : data) || response.data;
  }, []);

  const fetchBookingWalletBalance = useCallback(async () => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await axiosInstance.get('rider/wallet-balance', { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] GET rider/wallet-balance response:', response.status, response.data);
    if (!response.data || typeof response.data !== 'object') {
      throw new Error(response.data?.message || 'Unable to load wallet balance.');
    }
    const data = response.data?.data || response.data;
    return Number(
      data?.balance
      ?? data?.current_balance
      ?? data?.wallet_balance
      ?? response.data?.balance
      ?? response.data?.current_balance
      ?? response.data?.wallet_balance
      ?? 0,
    );
  }, []);

  const payBookingFromWallet = useCallback(async (amount, customerId = null) => {
    const token = await AsyncStorage.getItem('authToken');
    const params = { amount };
    if (customerId !== null && customerId !== undefined && String(customerId).trim()) {
      params.customerId = Number(customerId) || String(customerId);
      params.customer_id = Number(customerId) || String(customerId);
    }
    const response = await axiosInstance.post('rider/customer-wallet-pay', null, { params, headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    console.log('[Booking API] POST rider/customer-wallet-pay payload:', params);
    console.log('[Booking API] POST rider/customer-wallet-pay response:', response.status, response.data);
    if (response.data?.success === false) {
      throw new Error(response.data?.message || 'Unable to debit wallet balance.');
    }
    return response.data;
  }, []);

  const fetchRiderTripDetails = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required to load trip details.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/trip-details', {
        params: { order_id: orderId },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/trip-details response:', response.data);

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load trip details.');
      }

      return response.data.order || null;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/trip-details error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const acceptRiderOrder = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required to accept the order.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/accept-order', {
        order_id: orderId,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to accept order.');
      }

      const refreshResults = await Promise.allSettled([
        fetchRiderOrders(),
        fetchRiderTodaysEarnings(),
      ]);
      refreshResults
        .filter((result) => result.status === 'rejected')
        .forEach((result) => {
          showErrorToast(result.reason, 'Unable to refresh order information.');
        });

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/accept-order error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, [fetchRiderOrders, fetchRiderTodaysEarnings]);

  const updateRiderOrderStatus = useCallback(async (orderId, status) => {
    if (!orderId || !status) {
      throw new Error('Order ID and status are required to update order status.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/update-order-status', {
        order_id: orderId,
        status,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const responseData = response.data || {};
      const successMessage = String(responseData.message || '').toLowerCase();
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 'true' ||
        successMessage.includes('successfully');

      if (!requestSucceeded) {
        throw new Error(responseData.message || 'Unable to update order status.');
      }

      setRiderOrders((previousOrders) => previousOrders.map((order) => {
        const currentId = order.id || order.order_pk_id || order.order_id;
        return String(currentId) === String(orderId) ? { ...order, status } : order;
      }));

      return responseData;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/update-order-status error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const updateRiderLiveLocation = useCallback(async ({ orderId, latitude, longitude, flag }) => {
    console.log('live location update called with:', { orderId, latitude, longitude, flag });
    if (!orderId || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)) || !flag) {
      throw new Error('Order ID, latitude, longitude, and flag are required to update live location.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/update-live-location', null, {
        params: {
          order_id: orderId,
          lat: latitude,
          lon: longitude,
          flag,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await AsyncStorage.multiSet([
        [LIVE_LOCATION_ORDER_ID_KEY, String(orderId)],
        [LIVE_LOCATION_FLAG_KEY, flag],
      ]);

      console.log('[HomeContext] live location updated:', {
        orderId,
        latitude,
        longitude,
        flag,
        response: response.data,
      });

      return response.data;
    } catch (error) {
      console.log(
        '[HomeContext] live location update error:',
        error.response?.data || error.message
      );
      throw error;
    }
  }, []);

  const fetchRiderProfile = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/profile', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load rider profile.');
      }

      const profile = normalizeRiderProfile(response.data.rider);

      setRiderProfile(profile);
      return profile;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/profile error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderStats = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/stats', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load rider stats.');
      }

      setRiderStats(response.data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }, []);

  const updateRiderOnlineStatus = useCallback(async (isOnline) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/update-online-status', {
        is_online: isOnline ? 1 : 0,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to update online status.');
      }

      setRiderOnlineStatus(isOnline);
      return response.data;
    } catch (error) {
      throw error;
    }
  }, []);

  const updateRiderProfile = useCallback(async (payload) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const profileImage = payload?.profile_picture;
      const hasProfileImage = Boolean(profileImage?.uri);
      let requestPayload = payload;
      const requestHeaders = {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      if (hasProfileImage) {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (key !== 'profile_picture' && value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });

        const imageUri = String(profileImage.uri);
        const extension = imageUri.split('?')[0].split('.').pop()?.toLowerCase() || 'jpg';
        formData.append('profile_picture', {
          uri: imageUri,
          name: profileImage.fileName || `profile-picture.${extension}`,
          type: profileImage.mimeType || (extension === 'png' ? 'image/png' : 'image/jpeg'),
        });

        requestPayload = formData;
        requestHeaders['Content-Type'] = 'multipart/form-data';
      }

      const response = await axiosInstance.post('rider/profile/update', requestPayload, {
        headers: requestHeaders,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to update rider profile.');
      }

      const profile = normalizeRiderProfile(response.data.rider || response.data.profile);
      if (profile) {
        setRiderProfile(profile);
      }

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/profile update error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchRiderDocuments = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/document-list', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to load rider documents.');
      }

      const documents = Array.isArray(response.data?.data?.documents)
        ? response.data.data.documents
        : [];
      setRiderDocuments(documents);
      return documents;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/document-list error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const fetchNonDeliveryReasons = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.get('rider/non-delivery-reason-list', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/non-delivery-reason-list response:', response.data);

      const responseData = response.data || {};
      const reasons = Array.isArray(responseData.data) ? responseData.data : [];
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        reasons.length > 0;

      console.log('[HomeContext] non-delivery reason API success value:', responseData.success);

      if (!requestSucceeded) {
        throw new Error(response.data?.message || 'Unable to load non-delivery reasons.');
      }

      console.log('[HomeContext] non-delivery reasons parsed:', reasons);
      setNonDeliveryReasons(reasons);
      return reasons;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/non-delivery-reason-list error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const cancelRiderDelivery = useCallback(async ({ orderId, reasonId, remarks = '' }) => {
    if (!orderId || !reasonId) {
      throw new Error('Order ID and non-delivery reason are required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/cancel-deliver', null, {
        params: {
          order_id: orderId,
          reason_id: reasonId,
          remarks,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/cancel-deliver response:', response.data);

      const responseData = response.data || {};
      const successMessage = String(responseData.message || '').toLowerCase();
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 'true' ||
        successMessage.includes('successfully');

      if (!requestSucceeded) {
        throw new Error(response.data?.message || 'Unable to submit non-delivery report.');
      }

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/cancel-deliver error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const markItemMissing = useCallback(async ({ orderId, piece, notes = '' }) => {
    if (!orderId || !piece) {
      throw new Error('Order ID and missing piece count are required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/mark-item-missing', null, {
        params: {
          order_id: orderId,
          piece,
          notes,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/mark-item-missing response:', response.data);

      const responseData = response.data || {};
      const successMessage = String(responseData.message || '').toLowerCase();
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 'true' ||
        successMessage.includes('success');

      if (!requestSucceeded) {
        throw new Error(responseData.message || 'Unable to report missing item.');
      }

      return responseData;
    } catch (error) {
      console.error(
        '[HomeContext] rider/mark-item-missing error:',
        error?.response?.data || error?.message
      );
      throw error;
    }
  }, []);

  const reportDamagedItem = useCallback(async ({ orderId, notes = '', imageUris = [] }) => {
    if (!orderId) {
      throw new Error('Order ID is required to report damaged item.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const formData = new FormData();

      formData.append('order_id', String(orderId));
      formData.append('notes', notes);
      imageUris.slice(0, 4).forEach((uri, index) => {
        const extension = String(uri).split('?')[0].split('.').pop()?.toLowerCase() || 'jpg';

        formData.append(`image_${index + 1}`, {
          uri,
          name: `damaged-item-${index + 1}.${extension}`,
          type: extension === 'png' ? 'image/png' : 'image/jpeg',
        });
      });

      const response = await axiosInstance.post('rider/report-damaged-item', formData, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('[HomeContext] rider/report-damaged-item response:', response.data);

      const responseData = response.data || {};
      const successMessage = String(responseData.message || '').toLowerCase();
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 'true' ||
        successMessage.includes('success');

      if (!requestSucceeded) {
        throw new Error(responseData.message || 'Unable to report damaged item.');
      }

      return responseData;
    } catch (error) {
      console.error(
        '[HomeContext] rider/report-damaged-item error:',
        error?.response?.data || error?.message
      );
      throw error;
    }
  }, []);

  const rescheduleRiderOrder = useCallback(async ({
    orderId,
    requestedDeliveryDate,
    requestedDeliveryTime,
    reason,
  }) => {
    if (!orderId || !requestedDeliveryDate || !requestedDeliveryTime || !reason) {
      throw new Error('Order ID, date, time, and reschedule reason are required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await axiosInstance.post('rider/reschedule-order', null, {
        params: {
          order_id: orderId,
          requested_delivery_date: requestedDeliveryDate,
          requested_delivery_time: requestedDeliveryTime,
          reason,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      console.log('[HomeContext] rider/reschedule-order response:', response.data);

      const responseData = response.data || {};
      const successMessage = String(responseData.message || '').toLowerCase();
      const requestSucceeded =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 'true' ||
        successMessage.includes('successfully');

      if (!requestSucceeded) {
        throw new Error(responseData.message || 'Unable to reschedule delivery.');
      }

      return responseData;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/reschedule-order error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, []);

  const uploadRiderDocument = useCallback(async (asset, documentType) => {
    if (!asset?.uri || !documentType) {
      throw new Error('A document image and document type are required.');
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      const uri = String(asset.uri);
      const extension = uri.split('?')[0].split('.').pop()?.toLowerCase() || 'jpg';
      const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';
      const formData = new FormData();

      formData.append('document_type', documentType);
      formData.append('file', {
        uri,
        name: asset.fileName || `${documentType}.${extension}`,
        type: asset.mimeType || mimeType,
      });

      const response = await axiosInstance.post('rider/upload-document', formData, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('[HomeContext] rider/upload-document response:', response.data);

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to upload document.');
      }

      const uploadedProfile = normalizeRiderProfile(
        response.data.rider || response.data.profile
      );
      if (uploadedProfile) {
        setRiderProfile(uploadedProfile);
      }

      await fetchRiderDocuments();

      return response.data;
    } catch (error) {
      // console.error(
      //   '[HomeContext] rider/upload-document error:',
      //   error.response?.data || error.message
      // );
      throw error;
    }
  }, [fetchRiderDocuments]);

  return (
    <HomeContext.Provider
      value={{
        fetchRiderOrders,
        fetchRiderOrderById,
        fetchRiderOrderPaymentDetails,
        fetchRiderWalletLedger,
        fetchRiderCodLedger,
        submitRiderCod,
        fetchRiderWalletBalance,
        makeRiderWithdrawalRequest,
        collectRiderCod,
        createRiderBillDeskPayment,
        rechargeRiderWallet,
        fetchRiderEarnings,
        fetchRiderTodaysEarnings,
        fetchBookingLocations,
        fetchAgentBookings,
        fetchCustomerDetailsByMobile,
        registerBookingCustomer,
        checkBookingPincode,
        saveBookingLocation,
        fetchBookingRates,
        createBookingOrder,
        createPostpaidBookingOrder,
        createPostpaidBookingOrderDirect,
        createBookingPayment,
        fetchBookingInvoices,
        fetchBookingWalletBalance,
        payBookingFromWallet,
        fetchRiderTripDetails,
        acceptRiderOrder,
        updateRiderOrderStatus,
        updateRiderLiveLocation,
        fetchRiderProfile,
        fetchRiderStats,
        updateRiderOnlineStatus,
        fetchRiderDocuments,
        fetchNonDeliveryReasons,
        cancelRiderDelivery,
        markItemMissing,
        reportDamagedItem,
        rescheduleRiderOrder,
        updateRiderProfile,
        uploadRiderDocument,
        riderOrders,
        riderProfile,
        riderStats,
        riderOnlineStatus,
        riderDocuments,
        nonDeliveryReasons,
        walletBalance,
        todayEarnings,
        todayDelivered,
        earningsByPeriod,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
};

export const useHome = () => {
  const context = useContext(HomeContext);

  if (!context) {
    throw new Error('useHome must be used inside HomeProvider.');
  }

  return context;
};

export default HomeContext
