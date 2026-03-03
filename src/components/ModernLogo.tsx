import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

export default function ModernLogo({ size = 40 }: { size?: number }) {
    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width="100%" height="100%" viewBox="0 0 1024 1024">
                <Defs>
                    <SvgLinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor="#2563eb" stopOpacity="1" />
                        <Stop offset="100%" stopColor="#60a5fa" stopOpacity="1" />
                    </SvgLinearGradient>
                </Defs>
                <Rect width="1024" height="1024" fill="url(#grad)" rx="220" />
                <Path
                    d="M220 780 V320 L512 600 L804 320 V780"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="100"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
        borderRadius: 8, // slight rounding for the container just in case
    },
});
