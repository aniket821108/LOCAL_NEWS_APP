import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Article } from './article';

export type RootStackParamList = {
  Home: undefined;
  Detail: { article: Article };
};

export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;
