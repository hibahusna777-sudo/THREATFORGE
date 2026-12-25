import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Badge, Label, Panel, Screen } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

const storeItems = [
  { id: 'health-pack', name: 'Health Pack', price: 100, icon: '+', color: colors.green, detail: 'Decorative operator loadout collectible.' },
  { id: 'scanner-boost', name: 'Scanner Boost', price: 150, icon: 'S', color: colors.blue, detail: 'Decorative operator loadout collectible.' },
  { id: 'xp-booster', name: 'XP Booster', price: 200, icon: 'XP', color: colors.purple, detail: 'Profile collectible; does not change mission rewards.' },
  { id: 'premium-pass', name: 'Premium Badge', price: 499, icon: '★', color: colors.gold, detail: 'Local profile badge; no external purchase.' },
];

export default function StoreScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const progression = useProgression();
  const [message, setMessage] = useState('');

  const buy = async (itemId: string, price: number) => {
    const purchased = await progression.purchaseItem(itemId, price);
    setMessage(purchased ? 'Item added to your loadout.' : 'Not enough credits or already owned.');
  };

  return (
    <Screen
      eyebrow="THREATFORGE MARKET"
      title="Store"
      description="Use mission-earned credits to collect local profile and loadout cosmetics.">
      <Panel style={styles.balancePanel}>
        <View>
          <Label color={colors.gold}>AVAILABLE CREDITS</Label>
          <Text style={styles.balanceValue}>{progression.credits}</Text>
        </View>
        <Badge color={colors.gold}>FIELD WALLET</Badge>
      </Panel>

      {message ? (
        <Text style={styles.message}>{message}</Text>
      ) : null}

      <View style={styles.storeGrid}>
        {storeItems.map((item) => {
          const owned = progression.ownedItems.includes(item.id);
          return (
            <Panel key={item.id} style={[styles.itemCard, isWide && styles.itemCardWide]}>
              <View style={[styles.itemIcon, { borderColor: `${item.color}66`, backgroundColor: `${item.color}18` }]}>
                <Text style={[styles.itemIconText, { color: item.color }]}>{item.icon}</Text>
              </View>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemDetail}>{item.detail}</Text>
              <Pressable
                accessibilityRole="button"
                disabled={owned}
                onPress={() => buy(item.id, item.price)}
                style={({ pressed }) => [
                  styles.buyButton,
                  owned && styles.ownedButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.buyText}>{owned ? 'OWNED' : `${item.price} CR`}</Text>
              </Pressable>
            </Panel>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  balancePanel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceValue: {
    marginTop: 6,
    color: colors.gold,
    fontSize: 30,
    fontWeight: '900',
  },
  message: {
    marginTop: 12,
    color: colors.blue,
    fontSize: 11,
    textAlign: 'center',
  },
  storeGrid: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  itemCard: { width: '48%', minHeight: 205, alignItems: 'center', justifyContent: 'center', padding: 12 },
  itemCardWide: { width: '31%' },
  itemIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconText: { fontSize: 28, fontWeight: '900' },
  itemName: { marginTop: 16, color: colors.text, fontSize: 16, fontWeight: '900' },
  itemDetail: { minHeight: 34, marginTop: 7, color: colors.muted, fontSize: 10, lineHeight: 16, textAlign: 'center' },
  buyButton: {
    width: '100%',
    height: 42,
    marginTop: 14,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1767B8',
  },
  ownedButton: { backgroundColor: '#23415F' },
  buyText: { color: colors.text, fontSize: 11, fontWeight: '900' },
  pressed: { opacity: 0.72 },
});
