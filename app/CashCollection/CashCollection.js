import React, { useMemo, useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import SignatureCanvas from 'react-native-signature-canvas';
import styles from './styles/styles';
import navigationStrings from '../constants/navigationStrings';
import { useHome } from '../contexts/HomeContext';
import colors from '../styles/colors';
const CashCollection = ({ route }) => {
  const navigation = useNavigation();
  const { collectRiderCod } = useHome();
  const orderId = route?.params?.orderId || 'Order';
  const internalOrderId = route?.params?.id;
  const amountToCollect = Number(route?.params?.amount || 250);
  const [receivedAmount, setReceivedAmount] = useState(amountToCollect.toFixed(2));
  const [hasSignature, setHasSignature] = useState(false);
  const [signatureData, setSignatureData] = useState(null);
  const [isSignatureModalVisible, setIsSignatureModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dialog, setDialog] = useState(null);
  const signatureRef = useRef(null);

  const showDialog = (title, message, onConfirm) => {
    setDialog({ title, message, onConfirm });
  };

  const changeToReturn = useMemo(() => {
    const received = Number(receivedAmount) || 0;
    return Math.max(received - amountToCollect, 0);
  }, [amountToCollect, receivedAmount]);

const confirmCashReceived = async () => {
  if (Number(receivedAmount) < amountToCollect || receivedAmount.trim() === '') {
    showDialog('Amount incomplete', `Please enter at least ₹${amountToCollect}.`);
    return;
  }

  if (!internalOrderId) {
    showDialog('Order ID missing', 'Unable to collect COD for this order.');
    return;
  }

  if (!signatureData) {
    showDialog('Signature required', 'Please capture the customer signature first.');
    return;
  }

  setSubmitting(true);
  try {
    const response = await collectRiderCod(internalOrderId, signatureData);
    const collectedOrder = response?.order || {};
    const collectedParams = {
      orderId,
      id: internalOrderId,
      amount: Number(collectedOrder.original_price || amountToCollect),
      customerName: route?.params?.customerName,
      paymentMethod: collectedOrder.payment_method || 'COD',
      paymentStatus: collectedOrder.payment_status || 'Collected',
      signature_image: signatureData,
      order: collectedOrder,
      message: response?.message,
    };
    showDialog(
      'Cash received',
      'The cash payment has been recorded.',
      () => navigation.navigate(navigationStrings.COLLECTEDCASH, collectedParams)
    );
  } catch (error) {
    showDialog('Collection failed', error.message || 'Unable to collect COD.');
  } finally {
    setSubmitting(false);
  }
};

  const handleSignatureOK = (signature) => {
    setSignatureData(signature);
    setHasSignature(true);
    setIsSignatureModalVisible(false);
  };

  const clearSignature = () => {
    signatureRef.current?.clearSignature();
    setSignatureData(null);
    setHasSignature(false);
  };

  return (
    <View style={styles.screen}>
  <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />        <View style={styles.titleBar}>
        <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}>
          <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>Cash Collection</Text>
        <View style={styles.titleBarSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          {/* <Pressable accessibilityLabel="Go back" hitSlop={8} style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>←</Text>
          </Pressable> */}
          {/* <Text style={styles.title}>Cash Collection</Text> */}
          
          <Text style={styles.subtitle}>Order #{orderId} · Collect from customer</Text>
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>AMOUNT TO COLLECT</Text>
          <Text style={styles.amount}>₹{amountToCollect.toFixed(2)}</Text>
        </View>

        <Text style={[styles.fieldLabel, styles.receivedFieldLabel]}>AMOUNT RECEIVED FROM CUSTOMER</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.currency}>₹</Text>
          <TextInput
            accessibilityLabel="Amount received from customer"
            value={receivedAmount}
            onChangeText={setReceivedAmount}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor="#6D6D76"
            style={styles.amountInput}
          />
        </View>

        {/* <Text style={[styles.fieldLabel, styles.changeFieldLabel]}>CHANGE TO RETURN</Text>
        <View style={styles.changeCard}>
          <Text style={styles.changeAmount}>₹{changeToReturn}</Text>
        </View> */}

        <Text style={[styles.fieldLabel, styles.signatureFieldLabel]}>CUSTOMER SIGNATURE</Text>
        <Pressable style={styles.signatureBox} onPress={() => setIsSignatureModalVisible(true)}>
          {signatureData ? (
            <Image source={{ uri: signatureData }} style={styles.signaturePreview} resizeMode="contain" />
          ) : (
            <Text style={styles.signatureIcon}>✍️</Text>
          )}
          <Text style={[styles.signaturePrompt, hasSignature && styles.signatureCaptured]}>
            {hasSignature ? '✓ Signature captured · Tap to edit' : 'Tap here to sign'}
          </Text>
        </Pressable>

          <Pressable style={styles.confirmButton} onPress={confirmCashReceived} disabled={submitting}>
            <Text style={styles.confirmText}>{submitting ? 'Submitting...' : '☑ Confirm Cash Received'}</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={isSignatureModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsSignatureModalVisible(false)}
      >
        <View style={styles.signatureModalBackdrop}>
          <View style={styles.signatureModalCard}>
            <Text style={styles.signatureModalTitle}>Customer Signature</Text>
            <Text style={styles.signatureModalSubtitle}>Draw the customer signature below</Text>
            <View style={styles.signatureCanvasWrap}>
              <SignatureCanvas
                ref={signatureRef}
                onOK={handleSignatureOK}
                onEmpty={() => showDialog('Signature required', 'Please draw a signature before saving.')}
                descriptionText="Sign here"
                clearText="Clear"
                confirmText="Save"
                autoClear={false}
                penColor="#111111"
                backgroundColor="#FFFFFF"
              />
            </View>
            <View style={styles.signatureModalActions}>
              <Pressable style={styles.signatureClearButton} onPress={() => signatureRef.current?.readSignature()}>
                <Text style={styles.signatureClearText}>Save</Text>
              </Pressable>
              <Pressable style={styles.signatureClearButton} onPress={clearSignature}>
                <Text style={styles.signatureClearText}>Clear</Text>
              </Pressable>
              <Pressable style={styles.signatureCancelButton} onPress={() => setIsSignatureModalVisible(false)}>
                <Text style={styles.signatureCancelText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(dialog)}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog(null)}
      >
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogIcon}>
              <Text style={styles.dialogIconText}>{dialog?.title === 'Cash received' ? '✓' : '!'}</Text>
            </View>
            <Text style={styles.dialogTitle}>{dialog?.title}</Text>
            <Text style={styles.dialogMessage}>{dialog?.message}</Text>
            <Pressable
              style={[styles.dialogButton, dialog?.title === 'Cash received' && styles.dialogSuccessButton]}
              onPress={async () => {
                const onConfirm = dialog?.onConfirm;
                setDialog(null);
                await onConfirm?.();
              }}
            >
              <Text style={styles.dialogButtonText}>{dialog?.onConfirm ? 'Continue' : 'Got it'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CashCollection;
