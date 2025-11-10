import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface UserAvatarProps {
  source: ImageSourcePropType;
  size?: number;
  style?: any;
}

export function UserAvatar({ source, size = 32, style }: UserAvatarProps) {
  return (
    <LinearGradient
      colors={["#6366F1", "#EC4899"]}
      style={[
        {
          width: size * 1.5,
          height: size * 1.5,
          borderRadius: size * 0.375,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <Image
        source={source}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </LinearGradient>
  );
}