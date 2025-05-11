import React from 'react';
import { View, Text ,Image} from 'react-native';
import logo from '../../assets/logo.png';

const IRLLogo = () => {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {/* i */}
      {/* <View
        style={{
          width: 5,
          height: 40,
        //  backgroundColor: '#FF7DA4',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 2,
          borderRadius: 3,
        }}>
        <Text style={{ color: '#FF7DA4', fontSize: 28, fontWeight: 'bold' }}>I</Text>
      </View> */}

      {/* r */}
      {/* <View
        style={{
          width:10,
          height: 40,
         // backgroundColor: '#FFCC00',
          justifyContent: 'center',
          alignItems: 'center',
          
          borderRadius: 3,
        }}>
        <Text style={{ color: '#FFCC00', fontSize: 28, fontWeight: 'bold' }}>r</Text>
      </View>

      {/* l */}
      {/* <View
        style={{
          width: 5,
          height: 40,
        //  backgroundColor: '#6D3FC6',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 6, 
          borderRadius: 3,
        }}>
        <Text style={{ color: '#6D3FC6', fontSize: 28, fontWeight: 'bold' }}>l</Text>
      </View>

      {/* Social */}
      {/* <View>
        <Text style={{ fontSize: 30, fontWeight: '800', color: '#000' }}>Social</Text>
      </View> */} 
      {/* <Image source={logo} style={}/> */}
    </View>
  );
};

export default IRLLogo;
