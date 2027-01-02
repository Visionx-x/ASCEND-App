import { useState } from 'react';
import OverviewTab from '../../components/owner/OverviewTab.jsx';
import UsersTab from '../../components/owner/UsersTab.jsx';
import OrdersTab from '../../components/owner/OrdersTab.jsx';
import SupportTab from '../../components/owner/SupportTab.jsx';
import ItemsTab from '../../components/owner/ItemsTab.jsx';
import ShopEditor from './ShopEditor.jsx';
import OwnerShop from './OwnerShop.jsx';
import LegalTab from '../../components/owner/LegalTab.jsx';

const TABS = { Legal: '📜', Overview: '📊', Orders: '💰', Support: '💬', Users: '👥', Offers: '🎁', Shop: '🛒', Tools: '🛠️' };
const PAGES = { Legal: LegalTab, Overview: OverviewTab, Orders: OrdersTab, Support: SupportTab, Users: UsersTab, Offers: ItemsTab, Shop: ShopEditor, Tools: OwnerShop };

export default function Owner(props) {
  const [tab, setTab] = useState('Overview');
  const Page = PAGES[tab];
  return (
    <div className="ui-app view-enter space-y-3">
      <button onClick={props.onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
      <div className="grid grid-cols-4 gap-1.5" role="tablist">
        {Object.entries(TABS).map(([name, icon]) => (
          <button key={name} role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`rounded-2xl py-2 ${tab === name ? 'ui-go' : 'ui-panel text-slate-300'}`}>
            <span className="block text-xl">{icon}</span><span className="block text-[10px] font-bold">{name}</span>
          </button>
        ))}
      </div>
      <h2 className="font-display text-2xl font-bold text-white">{tab}</h2>
      <Page {...props} />
    </div>
  );
}
