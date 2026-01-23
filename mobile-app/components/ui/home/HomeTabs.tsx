import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import MarketAnalysisWidget from './MarketAnalysisWidget';
import { AuctionsTab } from './tabs/AuctionsTab';
import { LiveSellTab } from './tabs/LiveSellTab';
import { TendersTab } from './tabs/TendersTab';
import type { CategoryFilterState } from './types';

interface HomeTabsProps {
  refreshKey: number;
  categoryFilter: CategoryFilterState;
  searchQuery: string;
}

type TabType = 'auctions' | 'tenders' | 'livesell';

export const HomeTabs: React.FC<HomeTabsProps> = ({ refreshKey, categoryFilter, searchQuery }) => {
  const [activeTab, setActiveTab] = useState<TabType>('auctions');

  const renderContent = () => {
    switch (activeTab) {
      case 'auctions':
        return (
          <AuctionsTab
            refreshKey={refreshKey}
            categoryFilter={categoryFilter}
            searchQuery={searchQuery}
          />
        );
      case 'tenders':
        return <TendersTab categoryFilter={categoryFilter} searchQuery={searchQuery} />;
      case 'livesell':
        return <LiveSellTab categoryFilter={categoryFilter} searchQuery={searchQuery} />;
      default:
        return null;
    }
  };

  const TabButton = ({ title, id, isActive }: { title: string; id: TabType; isActive: boolean }) => (
    <Pressable
      onPress={() => setActiveTab(id)}
      className={`flex-1 mx-1 rounded-full py-2.5 items-center justify-center transition-all duration-200 ${isActive
        ? 'bg-emerald-600 shadow-md shadow-emerald-200'
        : 'bg-gray-100 border border-transparent'
        }`}
    >
      <Text
        className={`font-cairo-bold text-sm ${isActive ? 'text-white' : 'text-gray-600'
          }`}
      >
        {title}
      </Text>
    </Pressable>
  );

  return (
    <View className="flex-1">
      {/* Widget التحليل */}
      <View className="px-4 pt-1 pb-0">
        <MarketAnalysisWidget />
      </View>

      {/* Tabs Header */}
      <View className="px-3 mt-2 mb-4">
        <View className="flex-row p-1 bg-white rounded-full border border-gray-100 shadow-sm">
          <TabButton title="المزادات" id="auctions" isActive={activeTab === 'auctions'} />
          <TabButton title="المناقصات" id="tenders" isActive={activeTab === 'tenders'} />
          <TabButton title="البيع المباشر" id="livesell" isActive={activeTab === 'livesell'} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-4 py-2"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
};

export default HomeTabs;
