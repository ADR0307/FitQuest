
import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#42D392',
                tabBarInactiveTintColor: '#94A3B8',
                tabBarStyle: {
                    backgroundColor: '#1C293A',
                    borderTopColor: '#334155',
                    borderTopWidth: 1,
                    height: 65,
                    paddingTop: 8,
                    paddingBottom: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => (
                        <SymbolView
                            name={{
                                ios: 'house.fill',
                                android: 'home',
                                web: 'home',
                            }}
                            tintColor={color}
                            size={23}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="two"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => (
                        <SymbolView
                            name={{
                                ios: 'person.crop.circle.fill',
                                android: 'account_circle',
                                web: 'account_circle',
                            }}
                            tintColor={color}
                            size={23}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
