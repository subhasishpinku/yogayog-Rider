import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import navigationStrings from '../constants/navigationStrings';
import SplashScreen from '../SplashScreen/SplashScreen';
import LoginScreen from '../LoginScreen/LoginScreen';
import VerifyOtpScreen from '../VerifyOtpScreen/VerifyOtpScreen';
import DashboardScreen from '../DashboardScreen/DashboardScreen';
import WithdrawEarnings from '../EarningsScreen/WithdrawEarnings';
import EditProfileScreen from '../ProfileScreen/EditProfileScreen';
import AcceptRejectOrder from '../AcceptRejectOrder/AcceptRejectOrder';
import ActiveDelivery from '../ActiveScreen/ActiveDelivery';
import AllProfileScreen from '../ALLProfileScreen/AllProfileScreen';
import DocumentsUploadSection from '../DocumentsUploadSection/DocumentsUploadSection';
import KYCPageVerification from '../KYCPageVerification/KYCPageVerification';
import KYCApproved from '../KYCApproved/KYCApproved';
import LiveLocationMap from '../LiveLocationMap/LiveLocationMap';
import LiveLocationShow from '../LiveLocationMap/LiveLocationShow';
import CodAmountCollect from '../CodAmountCollect/CodAmountCollect';
import QRPayment from '../QRPayment/QRPayment';
import BillDeskPayment from '../QRPayment/BillDeskPayment';
import CollectedCash from '../CollectedCash/CollectedCash';
import CashCollection from '../CashCollection/CashCollection';
import NonDeliveryReport from '../NonDeliveryReport/NonDeliveryReport';
import RTODetails from '../RTODetails/RTODetails';
import RescheduleDelivery from '../RescheduleDelivery/RescheduleDelivery';
import CODHandover from '../CODHandover/CODHandover';
import CallCustomer from '../CallCustomers/CallCustomers';
import RegisterScreen from '../RegisterScreen/RegisterScreen';
import DeactivateScreen from '../ActiveScreen/DeactivateScreen';
import ActiveList from '../ActiveScreen/ActiveList';
import ActiveScreen from '../ActiveScreen/ActiveScreen';
import WalletScreen from '../WalletScreen/WalletScreen';
import OnlinePayment from '../OnlinePayment/OnlinePayment';
import ProfileScreen from '../ProfileScreen/ProfileScreen';
import OrderChainScreen from '../AcceptRejectOrder/OrderChainScreen';
import NetworkScreen from '../NetworkGps/NetworkScreen';
import GpsScreen from '../NetworkGps/GpsScreen';
import CodLedgerScreen from '../EarningsScreen/CodLedgerScreen';
import ItemMissingScreen from '../RTODetails/ItemMissingScreen';
import ShipmentDamagedScreen from '../RTODetails/ShipmentDamagedScreen';
import VehicleScreen from '../ALLProfileScreen/VehicleScreen';
import BankingSection from '../ALLProfileScreen/BankingSection';
import NewBooking from '../NewBooking/NewBooking';
import BikeScreen from '../BikeScreen/BikeScreen';
import TruckScreen from '../TruckScreen/TruckScreen';
import NationalScreen from '../NationalScreen/NationalScreen';
import NationalScreenExport from '../NationalScreenExport/NationalScreenExport';
import NationalScreenImport from '../NationalScreenImport/NationalScreenImport';
import ChooseBikeScreen from '../BikeScreen/ChooseBikeScreen';
import ConfirmBikeBooking from '../BikeScreen/ConfirmBikeBooking';
import WalletBikePayment from '../BikeScreen/WalletBikePayment';
import BookingSuccess from '../BikeScreen/BookingSuccess';
import BookingTruckSuccessScreen from '../TruckScreen/BookingTruckSuccessScreen';
import ChooseTruckScreen from '../TruckScreen/ChooseTruckScreen';
import PaymentTruckScreen from '../TruckScreen/PaymentTruckScreen';
import PaymentTruckWalletScreen from '../TruckScreen/PaymentTruckWalletScreen';
import TruckConfirmScreen from '../TruckScreen/TruckConfirmScreen';
import ChooseModeScreen from '../SplashScreen/ChooseModeScreen';
import PaymentBikeScreen
 from '../BikeScreen/PaymentBikeScreen';
import BookingBikeSuccess from '../BikeScreen/BookingBikeSuccess';
import SelectNationalPackage from '../NationalScreen/SelectNationalPackage';
import ChooseCourier from '../NationalScreen/ChooseCourier';
import ConfirmOrderNational from '../NationalScreen/ConfirmOrderNational';
import PaymentNationalScreen from '../NationalScreen/PaymentNationalScreen';
import BookingNationalSuccess from '../BikeScreen/BookingNationalSuccess';
import NationalExportChooseCourier from '../NationalScreenExport/NationalExportChooseCourier';
import NationalExportConfirmOrder from '../NationalScreenExport/NationalExportConfirmOrder';
import NationalExportPayment from '../NationalScreenExport/NationalExportPayment';
import NationalExportSelectPackage from '../NationalScreenExport/NationalExportSelectPackage';
import NationalExportSuccessScreen from '../NationalScreenExport/NationalExportSuccessScreen';
import NationalExportWalletScreen from '../NationalScreenExport/NationalExportWalletScreen';
import BookingSuccessNationalScreenImport from '../NationalScreenImport/BookingSuccessNationalScreenImport';
import ChooseCourierNationalScreenImport from '../NationalScreenImport/ChooseCourierNationalScreenImport';
import ConfirmOrderNationalScreenImport from '../NationalScreenImport/ConfirmOrderNationalScreenImport';
import NationalScreenImportSelectPackage from '../NationalScreenImport/NationalScreenImportSelectPackage';
import PaymentNationalScreenImport from '../NationalScreenImport/PaymentNationalScreenImport';
import WalletNationalScreenImport from '../NationalScreenImport/WalletNationalScreenImport';
import NationalWalletScreen from '../NationalScreen/NationalWalletScreen';
import NationalSuccessScreen from '../NationalScreen/NationalSuccessScreen';
import PinCodeCheck from '../PinCodeCheck/PinCodeCheck';
import CheckCodePinService from '../PinCodeCheck/CheckCodePinService';
import ProceedOdaBooking from '../PinCodeCheck/ProceedOdaBooking';
import WalletTopUp from '../EarningsScreen/WalletTopUp';
const Stack = createNativeStackNavigator();

const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name={navigationStrings.SPLASHSCREEN}
        component={SplashScreen}
      />
      <Stack.Screen
        name={navigationStrings.LOGINSCREEN}
        component={LoginScreen}
      />
      <Stack.Screen
        name={navigationStrings.VERIFYOTP}
        component={VerifyOtpScreen}
      />
      <Stack.Screen
        name={navigationStrings.DASHBOARDSCREEN}
        component={DashboardScreen}
      />
      <Stack.Screen
        name={navigationStrings.WITHDRAWEARNINGS}
        component={WithdrawEarnings}
      />
      <Stack.Screen
        name={navigationStrings.EDITPROFILESCREEN}
        component={EditProfileScreen}
      />
       <Stack.Screen
        name={navigationStrings.ACCEPTREJECTORDER}
        component={AcceptRejectOrder}
      />
      
       <Stack.Screen
        name={navigationStrings.ACTIVEDELIVERY}
        component={ActiveDelivery}
      />
      <Stack.Screen
        name={navigationStrings.ALLPROFILESCREEN}
        component={AllProfileScreen}
      />
       <Stack.Screen
        name={navigationStrings.DOCUMENTSUPLOADSECTION}
        component={DocumentsUploadSection}
      />
        <Stack.Screen
        name={navigationStrings.KYCVERIFICATION}
        component={KYCPageVerification}
      />
         <Stack.Screen
        name={navigationStrings.KYCAPPROVED}
        component={KYCApproved}
      />
         <Stack.Screen
        name={navigationStrings.LIVELOCATIONMAP}
        component={LiveLocationMap}
      />
          <Stack.Screen
        name={navigationStrings.LIVELOCATIONSHOW}
        component={LiveLocationShow}
      />
         <Stack.Screen
        name={navigationStrings.CODAMOUNTCOLLECT}
        component={CodAmountCollect}
      />
         <Stack.Screen
        name={navigationStrings.QRPAYMENT}
        component={QRPayment}
      />
      <Stack.Screen
        name={navigationStrings.BILLDESKPAYMENT}
        component={BillDeskPayment}
      />
      <Stack.Screen
        name={navigationStrings.CASHCOLLECTION}
        component={CashCollection}
      />
      <Stack.Screen
        name={navigationStrings.COLLECTEDCASH}
        component={CollectedCash}
      />
      <Stack.Screen
        name={navigationStrings.NONDELIVERYREPORT}
        component={NonDeliveryReport}
      />
        <Stack.Screen
        name={navigationStrings.RTODETAILS}
        component={RTODetails}
      />
       <Stack.Screen
        name={navigationStrings.RESCHEDULEDELIVERY}
        component={RescheduleDelivery}
      />
       <Stack.Screen
        name={navigationStrings.CODHANDOVER}
        component={CODHandover}
      />
       <Stack.Screen
        name={navigationStrings.CALLCUSTOMER}
        component={CallCustomer}
      />
         <Stack.Screen
        name={navigationStrings.REGISTERSCREEN}
        component={RegisterScreen}
      />
      <Stack.Screen
        name={navigationStrings.DEACTIVATESCREEN}
        component={DeactivateScreen}
      />
      <Stack.Screen
        name={navigationStrings.ACTIVELIST}
        component={ActiveList}
      />
      <Stack.Screen
        name={navigationStrings.ACTIVESCREEN}
        component={ActiveScreen}
      />
      <Stack.Screen
        name={navigationStrings.WALLETSCREEN}
        component={WalletScreen}
      />
      <Stack.Screen
        name={navigationStrings.ONLINEPAYMENT}
        component={OnlinePayment}
      />
      <Stack.Screen
          name={navigationStrings.PROFILESCREEN}
          component={ProfileScreen}
        />
      <Stack.Screen
          name={navigationStrings.ORDERCHAINSCREEN}
          component={OrderChainScreen}
        />
      <Stack.Screen
        name={navigationStrings.NETWORKSCREEN}
        component={NetworkScreen}
      />
      <Stack.Screen
        name={navigationStrings.GPSSCREEN}
        component={GpsScreen}
      />
        <Stack.Screen
        name={navigationStrings.CODLEDGERSCREEN}
        component={CodLedgerScreen}
      />
      <Stack.Screen
        name={navigationStrings.ITEMMISSINGSCREEN}
        component={ItemMissingScreen}
      />
      <Stack.Screen
        name={navigationStrings.SHIPMENTDAMAGEDSCREEN}
        component={ShipmentDamagedScreen}
      />
        <Stack.Screen
        name={navigationStrings.VEHICLESCREEN}
        component={VehicleScreen}
      />
        <Stack.Screen
        name={navigationStrings.BANKINGSECTION}
        component={BankingSection}
      />
         <Stack.Screen
        name={navigationStrings.NEWBOOKING}
        component={NewBooking}
      />

       <Stack.Screen
        name={navigationStrings.BIKESCREEN}
        component={BikeScreen}
      />
      <Stack.Screen
        name={navigationStrings.TRUCKSCREEN}
        component={TruckScreen}
      />
        <Stack.Screen
        name={navigationStrings.NATIONALSCREEN}
        component={NationalScreen}
      />
        <Stack.Screen
        name={navigationStrings.NATIONALSCREENIMPORT}
        component={NationalScreenImport}
      />
         <Stack.Screen
        name={navigationStrings.NATIONALSCREENEXPORT}
        component={NationalScreenExport}
      />


          <Stack.Screen
        name={navigationStrings.CHOOSEBIKESCREEN}
        component={ChooseBikeScreen}
      />
        <Stack.Screen
        name={navigationStrings.CONFIRMBOOKING}
        component={ConfirmBikeBooking}
      />
         <Stack.Screen
        name={navigationStrings.WALLETBIKEPAYMENT}
        component={WalletBikePayment}
      />
      <Stack.Screen
        name={navigationStrings.BOOKINGSUCCESS}
        component={BookingSuccess}
      />


               <Stack.Screen
        name={navigationStrings.BOOKINGTRUCKSUCCESSSCREEN}
        component={BookingTruckSuccessScreen}
      />


          <Stack.Screen
        name={navigationStrings.CHOOSETRUCKSCREEN}
        component={ChooseTruckScreen}
      />
        <Stack.Screen
        name={navigationStrings.PAYMENTTRUCKSCREEN}
        component={PaymentTruckScreen}
      />
         <Stack.Screen
        name={navigationStrings.PAYMENTTRUCKWALLETSCREEN}
        component={PaymentTruckWalletScreen}
      />
      <Stack.Screen
        name={navigationStrings.TRUCKCONFIRMSCREEN}
        component={TruckConfirmScreen}
      />
       <Stack.Screen
        name={navigationStrings.CHOOSEMODESCREEN}
        component={ChooseModeScreen}
      />

     <Stack.Screen
        name={navigationStrings.PAYMENTBIKESCREEN}
        component={PaymentBikeScreen}
      />
       <Stack.Screen
        name={navigationStrings.BOOKINGBIKESUCCESS}
        component={BookingBikeSuccess}
      />
        <Stack.Screen
        name={navigationStrings.SELECTNATIONALPACKAGE}
        component={SelectNationalPackage}
      />
         <Stack.Screen
        name={navigationStrings.CHOOOSECOURIER}
        component={ChooseCourier}
      />
 
     <Stack.Screen
        name={navigationStrings.CONFIRMORDERNATIONAL}
        component={ConfirmOrderNational}
      />
    <Stack.Screen
        name={navigationStrings.PAYMENTNATIONALSCRENN}
        component={PaymentNationalScreen}
      />
    <Stack.Screen
            name={navigationStrings.BOOKINGNATIONALSUCESS}
            component={BookingNationalSuccess}
          />
      <Stack.Screen
        name={navigationStrings.NATIONALEXPORTCHOOSECOURIER}
        component={NationalExportChooseCourier}
       />
        <Stack.Screen
        name={navigationStrings.NATIONALEXPORTCONFIRMORDER}
        component={NationalExportConfirmOrder}
      />
         <Stack.Screen
        name={navigationStrings.NATIONALEXPORTPAYMENT}
        component={NationalExportPayment}
      />
 
     <Stack.Screen
        name={navigationStrings.NATIONALEXPORTSELECTPACKAGE}
        component={NationalExportSelectPackage}
      />
    <Stack.Screen
        name={navigationStrings.NATIONALEXPORTSUCCESSSCREEN}
        component={NationalExportSuccessScreen}
      />
    <Stack.Screen
            name={navigationStrings.NATIONALEXPORTWALLETSCREEN}
            component={NationalExportWalletScreen}
          />
      <Stack.Screen
        name={navigationStrings.BOOKINGSUCCESSNATIONALSCREENIMPORT}
        component={BookingSuccessNationalScreenImport}
      />
      <Stack.Screen
        name={navigationStrings.CHOOSECOURIERNATIONALSCREENIMPORT}
        component={ChooseCourierNationalScreenImport}
      />
      <Stack.Screen
        name={navigationStrings.CONFIRMORDERNATIONALSCREENIMPORT}
        component={ConfirmOrderNationalScreenImport}
      />
      <Stack.Screen
        name={navigationStrings.NATIONALSCREENIMPORTSELECTPACKAGE}
        component={NationalScreenImportSelectPackage}
      />
       <Stack.Screen
        name={navigationStrings.PAYMENTNATIONALSCREENIMPORT}
        component={PaymentNationalScreenImport}
      />
        <Stack.Screen
            name={navigationStrings.WALLETNATIONALSCREENIMPORT}
            component={WalletNationalScreenImport}
        />
       <Stack.Screen
        name={navigationStrings.NATIONALWALLETSCREEN}
        component={NationalWalletScreen}
      />
        <Stack.Screen
            name={navigationStrings.NATIONALSUCCESSSCREEN}
            component={NationalSuccessScreen}
        />
       <Stack.Screen
            name={navigationStrings.PINCODECHECK}
            component={PinCodeCheck}
        />
      <Stack.Screen
            name={navigationStrings.CHECKCODEPINSERVICE}
            component={CheckCodePinService}
        />
         <Stack.Screen
            name={navigationStrings.PROCEEDODABOOKING}
            component={ProceedOdaBooking}
        />
         <Stack.Screen
            name={navigationStrings.WALLETTOPUP}
            component={WalletTopUp}
        />
     </Stack.Navigator>
  );
};

export default HomeStack;

