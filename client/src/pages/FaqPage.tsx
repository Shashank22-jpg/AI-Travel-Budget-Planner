import React from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Accordion } from '../components/ui/Accordion';

export const FaqPage: React.FC = () => {
  const faqs = [
    {
      title: 'How does Travel Budget AI calculate trip totals?',
      content: 'Our calculation engine combines 7 core cost components: transport mode (Flight/Train/Bus/Car), accommodation nightly rates multiplied by seasonal multipliers, daily food preferences, selected attraction costs, local transit estimates, shopping allowances, and emergency reserves.'
    },
    {
      title: 'How does the AI Date & Season Recommendation work?',
      content: 'Each destination in our library features a 12-month dataset scoring weather, crowd levels, and pricing. The AI evaluates your selected travel month and highlights off-season or shoulder-season windows where hotel and flight rates drop by 20-30%.'
    },
    {
      title: 'Can I customize my activity packages and daily expenses?',
      content: 'Yes! During Step 6 of the wizard, you can add custom activities with specific costs. You can also adjust daily food budgets, local transport modes, and emergency reserve funds.'
    },
    {
      title: 'Is currency conversion real-time?',
      content: 'Yes! Use the currency switcher in the navigation bar to immediately view your entire trip estimate in INR, USD, EUR, GBP, AED, or JPY.'
    },
    {
      title: 'Can I export my trip budget to PDF or JSON?',
      content: 'Absoltuely! Open any trip from your My Trips dashboard and click "Export JSON" or "Export Summary" to save a backup of your itemized travel plan.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <Badge variant="purple">Frequently Asked Questions</Badge>
        <h1 className="text-3xl font-extrabold text-white">Everything You Need to Know</h1>
        <p className="text-xs text-slate-400">Find answers regarding calculations, date scoring, and export options.</p>
      </div>

      <Accordion items={faqs} />
    </div>
  );
};
