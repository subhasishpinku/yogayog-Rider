import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import styles from './styles/styles'
const  NationalScreenImport =() => {
  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId')
      .then((id) => console.log('[NationalScreenImport] bookingCustomerId:', id))
      .catch((error) => console.log('[NationalScreenImport] bookingCustomerId load error:', error))
  }, [])

  return (
    <View>
      <Text>NationalScreenImport</Text>
    </View>
  )
}
export default NationalScreenImport
