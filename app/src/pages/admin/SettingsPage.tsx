import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Settings, Globe, CreditCard, Bell, Shield, Palette, Save,
  CheckCircle, AlertTriangle, Mail, Smartphone, RefreshCw, Key,
  Database, Server, Zap, Layout,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const SettingRow = ({
  icon: Icon,
  title,
  description,
  children,
  iconColor = 'text-violet-600 bg-violet-50 dark:bg-violet-900/30',
}: {
  icon: any;
  title: string;
  description?: string;
  children: React.ReactNode;
  iconColor?: string;
}) => (
  <div className="flex items-center justify-between gap-4 py-4">
    <div className="flex items-start gap-3 flex-1 min-w-0">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 dark:text-white text-sm">{title}</p>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
      </div>
    </div>
    <div className="flex-shrink-0">{children}</div>
  </div>
);

const SectionCard = ({ title, description, children, icon: Icon }: any) => (
  <Card className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
    <CardHeader className="pb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-500/20">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <CardTitle className="text-base font-black">{title}</CardTitle>
          {description && <CardDescription className="text-xs">{description}</CardDescription>}
        </div>
      </div>
    </CardHeader>
    <Separator className="opacity-50" />
    <CardContent className="pt-2 divide-y divide-gray-100 dark:divide-gray-800">
      {children}
    </CardContent>
  </Card>
);

const AdminSettingsPage = () => {
  const [generalSettings, setGeneralSettings] = useState({
    platformName: 'SareeMarket Pro',
    supportEmail: 'support@sareemarket.com',
    contactPhone: '+91 98765 43210',
    platformUrl: 'https://sareemarket.com',
    maintenanceMode: false,
    registrationOpen: true,
    autoApproveShops: false,
  });

  const [paymentSettings, setPaymentSettings] = useState({
    razorpay: true,
    cashOnDelivery: true,
    upi: true,
    platformFeePercent: '3',
    minWithdrawal: '500',
    payoutDelay: '3',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailOnOrder: true,
    emailOnNewUser: true,
    emailOnReport: true,
    pushNotifications: false,
    weeklyReport: true,
    monthlyReport: true,
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorRequired: false,
    apiRateLimiting: true,
    loginAlerts: true,
    sessionTimeout: '60',
    maxLoginAttempts: '5',
  });

  const [saving, setSaving] = useState<string | null>(null);

  const handleSave = async (section: string) => {
    setSaving(section);
    await new Promise(r => setTimeout(r, 900));
    setSaving(null);
    toast.success(`${section} settings saved`, { description: 'Changes applied successfully.' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
            Settings
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Configure and manage your platform settings</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-bold gap-1.5 px-3 py-1.5">
            <CheckCircle className="w-3.5 h-3.5" /> System Operational
          </Badge>
        </div>
      </div>

      {/* Alert Banner */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-amber-800 dark:text-amber-200">Changes require caution</p>
          <p className="text-xs text-amber-600 dark:text-amber-300 mt-0.5">
            Modifying platform settings will affect all users immediately. Review changes before saving.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-1.5 h-auto gap-1 flex-wrap">
          {[
            { value: 'general', label: 'General', icon: Globe },
            { value: 'payments', label: 'Payments', icon: CreditCard },
            { value: 'notifications', label: 'Notifications', icon: Bell },
            { value: 'security', label: 'Security', icon: Shield },
          ].map(tab => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md font-semibold text-sm px-4 py-2.5 gap-2 transition-all"
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-4">
          <SectionCard title="Platform Identity" description="Core information about your marketplace" icon={Globe}>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Platform Name</Label>
                  <Input
                    value={generalSettings.platformName}
                    onChange={e => setGeneralSettings(s => ({ ...s, platformName: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Platform URL</Label>
                  <Input
                    value={generalSettings.platformUrl}
                    onChange={e => setGeneralSettings(s => ({ ...s, platformUrl: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Support Email</Label>
                  <Input
                    type="email"
                    value={generalSettings.supportEmail}
                    onChange={e => setGeneralSettings(s => ({ ...s, supportEmail: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Contact Phone</Label>
                  <Input
                    value={generalSettings.contactPhone}
                    onChange={e => setGeneralSettings(s => ({ ...s, contactPhone: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Platform Controls" description="Manage platform accessibility and features" icon={Layout}>
            <SettingRow
              icon={Zap}
              title="Maintenance Mode"
              description="Temporarily disable the platform for all non-admin users"
              iconColor="text-amber-600 bg-amber-50 dark:bg-amber-900/30"
            >
              <Switch
                checked={generalSettings.maintenanceMode}
                onCheckedChange={v => setGeneralSettings(s => ({ ...s, maintenanceMode: v }))}
              />
            </SettingRow>
            <SettingRow
              icon={CheckCircle}
              title="Open Registration"
              description="Allow new users to register on the platform"
              iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30"
            >
              <Switch
                checked={generalSettings.registrationOpen}
                onCheckedChange={v => setGeneralSettings(s => ({ ...s, registrationOpen: v }))}
              />
            </SettingRow>
            <SettingRow
              icon={CheckCircle}
              title="Auto-Approve Shops"
              description="Automatically approve new seller shop registrations"
              iconColor="text-blue-600 bg-blue-50 dark:bg-blue-900/30"
            >
              <Switch
                checked={generalSettings.autoApproveShops}
                onCheckedChange={v => setGeneralSettings(s => ({ ...s, autoApproveShops: v }))}
              />
            </SettingRow>
          </SectionCard>

          <div className="flex justify-end">
            <Button
              onClick={() => handleSave('General')}
              disabled={saving === 'General'}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md shadow-violet-500/30 gap-2 px-6"
            >
              {saving === 'General' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving === 'General' ? 'Saving…' : 'Save General Settings'}
            </Button>
          </div>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-4">
          <SectionCard title="Payment Gateways" description="Enable or disable payment methods" icon={CreditCard}>
            <SettingRow
              icon={CreditCard}
              title="Razorpay"
              description="Accept credit/debit cards and UPI via Razorpay"
              iconColor="text-blue-600 bg-blue-50 dark:bg-blue-900/30"
            >
              <Switch checked={paymentSettings.razorpay} onCheckedChange={v => setPaymentSettings(s => ({ ...s, razorpay: v }))} />
            </SettingRow>
            <SettingRow
              icon={Smartphone}
              title="UPI Payments"
              description="Accept direct UPI transfers"
              iconColor="text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
            >
              <Switch checked={paymentSettings.upi} onCheckedChange={v => setPaymentSettings(s => ({ ...s, upi: v }))} />
            </SettingRow>
            <SettingRow
              icon={CreditCard}
              title="Cash on Delivery"
              description="Allow customers to pay upon delivery"
              iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30"
            >
              <Switch checked={paymentSettings.cashOnDelivery} onCheckedChange={v => setPaymentSettings(s => ({ ...s, cashOnDelivery: v }))} />
            </SettingRow>
          </SectionCard>

          <SectionCard title="Commission & Payouts" description="Platform fee and payout configuration" icon={Database}>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Platform Fee (%)</Label>
                  <Input
                    type="number" min="0" max="30" value={paymentSettings.platformFeePercent}
                    onChange={e => setPaymentSettings(s => ({ ...s, platformFeePercent: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Min. Withdrawal (₹)</Label>
                  <Input
                    type="number" value={paymentSettings.minWithdrawal}
                    onChange={e => setPaymentSettings(s => ({ ...s, minWithdrawal: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Payout Delay (Days)</Label>
                  <Input
                    type="number" value={paymentSettings.payoutDelay}
                    onChange={e => setPaymentSettings(s => ({ ...s, payoutDelay: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-xl">
                💡 Platform fee is deducted before seller payout. Payout delay ensures payment security.
              </p>
            </div>
          </SectionCard>

          <div className="flex justify-end">
            <Button
              onClick={() => handleSave('Payment')}
              disabled={saving === 'Payment'}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md shadow-violet-500/30 gap-2 px-6"
            >
              {saving === 'Payment' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving === 'Payment' ? 'Saving…' : 'Save Payment Settings'}
            </Button>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <SectionCard title="Email Notifications" description="Configure when emails should be sent to admins" icon={Mail}>
            <SettingRow icon={Mail} title="New Order Alerts" description="Send email when a new order is placed">
              <Switch checked={notificationSettings.emailOnOrder} onCheckedChange={v => setNotificationSettings(s => ({ ...s, emailOnOrder: v }))} />
            </SettingRow>
            <SettingRow icon={Mail} title="New User Registration" description="Alert when a new user registers">
              <Switch checked={notificationSettings.emailOnNewUser} onCheckedChange={v => setNotificationSettings(s => ({ ...s, emailOnNewUser: v }))} />
            </SettingRow>
            <SettingRow icon={Mail} title="Report Submissions" description="Alert when a new content report is filed" iconColor="text-red-600 bg-red-50 dark:bg-red-900/30">
              <Switch checked={notificationSettings.emailOnReport} onCheckedChange={v => setNotificationSettings(s => ({ ...s, emailOnReport: v }))} />
            </SettingRow>
          </SectionCard>

          <SectionCard title="Report Scheduling" description="Automated performance reports delivered to your inbox" icon={Bell}>
            <SettingRow icon={Bell} title="Weekly Summary" description="Receive a platform summary every Monday">
              <Switch checked={notificationSettings.weeklyReport} onCheckedChange={v => setNotificationSettings(s => ({ ...s, weeklyReport: v }))} />
            </SettingRow>
            <SettingRow icon={Bell} title="Monthly Report" description="Detailed monthly analytics report">
              <Switch checked={notificationSettings.monthlyReport} onCheckedChange={v => setNotificationSettings(s => ({ ...s, monthlyReport: v }))} />
            </SettingRow>
            <SettingRow icon={Smartphone} title="Push Notifications" description="Enable browser push notifications" iconColor="text-amber-600 bg-amber-50 dark:bg-amber-900/30">
              <Switch checked={notificationSettings.pushNotifications} onCheckedChange={v => setNotificationSettings(s => ({ ...s, pushNotifications: v }))} />
            </SettingRow>
          </SectionCard>

          <div className="flex justify-end">
            <Button
              onClick={() => handleSave('Notification')}
              disabled={saving === 'Notification'}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md shadow-violet-500/30 gap-2 px-6"
            >
              {saving === 'Notification' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving === 'Notification' ? 'Saving…' : 'Save Notification Settings'}
            </Button>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <SectionCard title="Access Controls" description="Enforce security requirements for admin access" icon={Shield}>
            <SettingRow
              icon={Key}
              title="Require 2FA for Admins"
              description="Force all admin accounts to enable two-factor authentication"
              iconColor="text-violet-600 bg-violet-50 dark:bg-violet-900/30"
            >
              <Switch checked={securitySettings.twoFactorRequired} onCheckedChange={v => setSecuritySettings(s => ({ ...s, twoFactorRequired: v }))} />
            </SettingRow>
            <SettingRow
              icon={AlertTriangle}
              title="Login Alerts"
              description="Notify admins of new login attempts via email"
              iconColor="text-amber-600 bg-amber-50 dark:bg-amber-900/30"
            >
              <Switch checked={securitySettings.loginAlerts} onCheckedChange={v => setSecuritySettings(s => ({ ...s, loginAlerts: v }))} />
            </SettingRow>
            <SettingRow
              icon={Server}
              title="API Rate Limiting"
              description="Limit repeated API requests to prevent abuse"
              iconColor="text-blue-600 bg-blue-50 dark:bg-blue-900/30"
            >
              <Switch checked={securitySettings.apiRateLimiting} onCheckedChange={v => setSecuritySettings(s => ({ ...s, apiRateLimiting: v }))} />
            </SettingRow>
          </SectionCard>

          <SectionCard title="Session & Login Policy" description="Set limits on session duration and failed logins" icon={Key}>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Session Timeout (minutes)</Label>
                  <Input
                    type="number" value={securitySettings.sessionTimeout}
                    onChange={e => setSecuritySettings(s => ({ ...s, sessionTimeout: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-600 dark:text-gray-400">Max Failed Login Attempts</Label>
                  <Input
                    type="number" value={securitySettings.maxLoginAttempts}
                    onChange={e => setSecuritySettings(s => ({ ...s, maxLoginAttempts: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <div className="flex justify-end">
            <Button
              onClick={() => handleSave('Security')}
              disabled={saving === 'Security'}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md shadow-violet-500/30 gap-2 px-6"
            >
              {saving === 'Security' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving === 'Security' ? 'Saving…' : 'Save Security Settings'}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettingsPage;
