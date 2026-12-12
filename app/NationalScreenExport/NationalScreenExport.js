import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import styles from './styles/styles'
const  NationalScreenExport = () => {
  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId')
      .then((id) => console.log('[NationalScreenExport] bookingCustomerId:', id))
      .catch((error) => console.log('[NationalScreenExport] bookingCustomerId load error:', error))
  }, [])

  return (
    <View>
      <Text>NationalScreenExport</Text>
    </View>
  )
}
export default NationalScreenExport
