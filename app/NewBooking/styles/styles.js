import { StyleSheet } from 'react-native';
import colors from './colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ash,
  },
  titleBar: {
    height: 82,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  titleBarBack: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
   },
  titleBarBackText: {
    color: '#080808',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
    marginTop:8

  },
  titleBarText: {
    marginLeft: 8,
    color: '#080808',
    fontSize: 18,
    fontWeight: '900',
    marginTop:10
  },
  titleBarSpacer: {
    width: 40,
    marginLeft: 'auto',
  },
  titleBarAction: {
    width: 78,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#E8F7EC',
    transform: [{ translateY: 8 }],
  },
  titleBarActionImage: {
    width: 34,
    height: 34,
    marginTop: 3,
  },
  titleBarActionLabel: {
    marginTop: -1,
    color: '#080808',
    fontSize: 8,
    fontWeight: '800',
    lineHeight: 10,
  },
  bookingOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 18,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  bookingsSection: {
    marginTop: 22,
    paddingHorizontal: 14,
  },
  bookingsSectionTitle: {
    color: '#171717',
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 12,
  },
  bookingLoader: {
    marginVertical: 20,
  },
  bookingPageLoader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(247, 245, 253, 0.55)',
  },
  bookingMessage: {
    color: '#777777',
    textAlign: 'center',
    paddingVertical: 24,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  bookingCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookingCardTitle: {
    color: '#18265B',
    fontSize: 16,
    fontWeight: '900',
  },
  bookingOrderNumber: {
    color: '#777777',
    fontSize: 12,
    marginTop: 3,
  },
  bookingStatus: {
    color: '#43835A',
    backgroundColor: '#E4F7E8',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    fontSize: 11,
    fontWeight: '800',
  },
  bookingRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  bookingRouteBlock: {
    flex: 1,
  },
  bookingDropBlock: {
    paddingLeft: 10,
  },
  bookingRouteLabel: {
    color: '#8A8A8A',
    fontSize: 10,
    fontWeight: '900',
  },
  bookingRouteValue: {
    color: '#252525',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  bookingArrow: {
    color: '#172A66',
    fontSize: 20,
    paddingHorizontal: 8,
  },
  bookingCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
  },
  bookingDate: {
    color: '#888888',
    fontSize: 11,
  },
  bookingAmount: {
    color: '#172A66',
    fontSize: 16,
    fontWeight: '900',
  },
  bookingMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    color: '#666666',
    fontSize: 11,
  },
  bookingOption: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  bookingOptionIconCircle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#EAF0FF',
  },
  bookingOptionImage: {
    width: 30,
    height: 30,
  },
  bookingOptionLabel: {
    marginTop: 7,
    color: '#252525',
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
});

export default styles;
