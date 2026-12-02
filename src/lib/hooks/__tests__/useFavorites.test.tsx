import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Pressable, Text, View } from 'react-native';

import {
  __resetFavoritesStoreForTests,
  FAVORITES_STORAGE_KEY,
  useFavorites,
} from '@/lib/hooks/useFavorites';

function FavoritesHarness({ id }: { id: string }) {
  const { favoriteIds, isFavorite, toggleFavorite, isLoaded } = useFavorites();
  return (
    <View>
      <Text testID={`loaded-${id}`}>{isLoaded ? 'loaded' : 'loading'}</Text>
      <Text testID={`count-${id}`}>{String(favoriteIds.size)}</Text>
      <Text testID={`status-${id}`}>{isFavorite('cp-tc-01') ? 'fav' : 'not-fav'}</Text>
      <Pressable testID={`toggle-${id}`} onPress={() => toggleFavorite('cp-tc-01')}>
        <Text>toggle</Text>
      </Pressable>
    </View>
  );
}

describe('useFavorites', () => {
  beforeEach(async () => {
    __resetFavoritesStoreForTests();
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('hydrates stored favorites, toggles optimistically, persists under cp:favorites:v1, and syncs consumers', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['cp-gs-01']));

    await render(
      <>
        <FavoritesHarness id="a" />
        <FavoritesHarness id="b" />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('loaded-a').props.children).toBe('loaded');
    });

    expect(screen.getByTestId('count-a').props.children).toBe('1');
    expect(screen.getByTestId('status-a').props.children).toBe('not-fav');
    expect(screen.getByTestId('status-b').props.children).toBe('not-fav');

    await fireEvent.press(screen.getByTestId('toggle-a'));

    expect(screen.getByTestId('status-a').props.children).toBe('fav');
    expect(screen.getByTestId('status-b').props.children).toBe('fav');
    expect(screen.getByTestId('count-a').props.children).toBe('2');

    await waitFor(async () => {
      const saved = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      expect(JSON.parse(saved ?? '[]')).toEqual(['cp-gs-01', 'cp-tc-01']);
    });

    await fireEvent.press(screen.getByTestId('toggle-b'));

    expect(screen.getByTestId('status-a').props.children).toBe('not-fav');
    expect(screen.getByTestId('count-a').props.children).toBe('1');
  });

  it('resets corrupt JSON or wrong-shape stored data to an empty set without crashing', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, '{corrupt-json');

    await render(<FavoritesHarness id="corrupt" />);

    await waitFor(() => {
      expect(screen.getByTestId('loaded-corrupt').props.children).toBe('loaded');
    });
    expect(screen.getByTestId('count-corrupt').props.children).toBe('0');

    __resetFavoritesStoreForTests();
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ wrong: 'shape' }));

    await render(<FavoritesHarness id="wrong-shape" />);

    await waitFor(() => {
      expect(screen.getByTestId('loaded-wrong-shape').props.children).toBe('loaded');
    });
    expect(screen.getByTestId('count-wrong-shape').props.children).toBe('0');

    __resetFavoritesStoreForTests();
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['cp-tc-01', 42]));

    await render(<FavoritesHarness id="bad-items" />);

    await waitFor(() => {
      expect(screen.getByTestId('loaded-bad-items').props.children).toBe('loaded');
    });
    expect(screen.getByTestId('count-bad-items').props.children).toBe('0');
  });
});
