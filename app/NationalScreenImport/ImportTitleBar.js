import React from 'react';
import { Pressable, Text, View } from 'react-native';

const ImportTitleBar = ({ navigation, title }) => (
  <View style={styles.titleBar}>
    <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}>
      <Text style={styles.titleBarBackText}>‹</Text>
    </Pressable>
    <Text style={styles.titleBarText}>{title}</Text>
    <View style={styles.titleBarSpacer} />
  </View>
);

const styles = {
  titleBar: { height: 70, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', backgroundColor: '#FFFFFF', elevation: 8, shadowColor: '#000000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.2, shadowRadius: 8 },
  titleBarBack: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  titleBarBackText: { color: '#080808', fontSize: 34, lineHeight: 36 },
  titleBarText: { marginLeft: 8, color: '#080808', fontSize: 18, fontWeight: '900' },
  titleBarSpacer: { width: 36 },
};

export default ImportTitleBar;
