import { StyleSheet } from 'react-native';
import colors from './colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ash,
  },
  titleBar: {
    height: 70,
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
  },
  titleBarText: {
    marginLeft: 8,
    color: '#080808',
    fontSize: 18,
    fontWeight: '900',
  },
  titleBarSpacer: {
    width: 40,
    marginLeft: 'auto',
  },
  bookingOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 18,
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
