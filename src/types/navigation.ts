import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Article } from './article';

export type RootTabParamList = {
  HomeTab: undefined;
  ExploreTab: { initialQuery?: string; initialPublisher?: string } | undefined;
  BookmarksTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<RootTabParamList> | undefined;
  Detail: { article: Article; relatedArticles?: Article[] };
};

export type MainTabScreenProps<T extends keyof RootTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<RootTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HomeScreenProps = MainTabScreenProps<'HomeTab'>;
export type ExploreScreenProps = MainTabScreenProps<'ExploreTab'>;
export type BookmarksScreenProps = MainTabScreenProps<'BookmarksTab'>;
export type ProfileScreenProps = MainTabScreenProps<'ProfileTab'>;
export type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;
