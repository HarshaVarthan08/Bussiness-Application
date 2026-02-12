'use client';

import { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell, Legend, Area, AreaChart
} from 'recharts';
import { TrendingUp, Users, DollarSign, Activity, ArrowUp, ArrowDown, Package } from 'lucide-react';

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState<any>(null);

    useEffect(() => {
        fetch('/api/admin/metrics').then(async res => {
            if (res.ok) setMetrics(await res.json());
        });
    }, []);

    if (!metrics) return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                <p className="text-slate-500 font-medium">Loading Dashboard...</p>
            </div>
        </div>
    );

    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];

    // Safe checks
    const data = metrics.charts?.ordersOverTime || [];
    const catData = metrics.charts?.categorySales?.map((c: any) => ({ name: c.category, value: Number(c.value) })) || [];

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl">
                <h1 className="text-4xl font-bold mb-2">Dashboard Overview</h1>
                <p className="text-blue-100 text-lg">Welcome back, Admin! Here's what's happening with your business.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    icon={DollarSign}
                    title="Total Revenue"
                    value={`₹${metrics.summary.revenue.toLocaleString()}`}
                    trend="+12.5%"
                    trendUp={true}
                    gradient="from-green-400 to-emerald-600"
                />
                <MetricCard
                    icon={Package}
                    title="Total Orders"
                    value={metrics.summary.orders}
                    trend="+8.2%"
                    trendUp={true}
                    gradient="from-blue-400 to-blue-600"
                />
                <MetricCard
                    icon={Activity}
                    title="Pending Payments"
                    value={`₹${metrics.summary.pending.toLocaleString()}`}
                    trend="-3.1%"
                    trendUp={false}
                    gradient="from-orange-400 to-red-600"
                />
                <MetricCard
                    icon={Users}
                    title="Active Shops"
                    value="24"
                    trend="+2"
                    trendUp={true}
                    gradient="from-purple-400 to-purple-600"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Trend - Area Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-lg border border-slate-200 hover:shadow-xl transition-shadow">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-800">Revenue Trends</h3>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">This Month</span>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                    padding: '12px'
                                }}
                                labelFormatter={(label) => new Date(label).toLocaleDateString()}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#3b82f6"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Category Distribution - Donut Chart */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 hover:shadow-xl transition-shadow">
                    <h3 className="text-xl font-bold text-slate-800 mb-6">Sales by Category</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={catData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {catData.map((entry: any, index: number) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={COLORS[index % COLORS.length]}
                                        className="hover:opacity-80 transition-opacity cursor-pointer"
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                }}
                            />
                            <Legend
                                verticalAlign="bottom"
                                height={36}
                                iconType="circle"
                                wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-800">Recent Activity</h3>
                    <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        View All
                    </button>
                </div>
                <div className="space-y-4">
                    {metrics.activities && metrics.activities.length > 0 ? (
                        metrics.activities.map((activity: any, index: number) => (
                            <ActivityItem
                                key={index}
                                icon={activity.icon}
                                title={activity.title}
                                description={activity.description}
                                time={activity.time}
                                color={activity.color}
                            />
                        ))
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <p>No recent activities</p>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.6s ease-out;
                }
            `}</style>
        </div>
    );
}

function MetricCard({ icon: Icon, title, value, trend, trendUp, gradient }: any) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer group">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-4 rounded-xl bg-gradient-to-br ${gradient} shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon size={28} className="text-white" />
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {trendUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                    {trend}
                </div>
            </div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">{title}</p>
            <h4 className="text-3xl font-bold text-slate-800">{value}</h4>
        </div>
    );
}

function ActivityItem({ icon, title, description, time, color }: any) {
    return (
        <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
            <div className={`text-2xl ${color} p-3 rounded-xl`}>{icon}</div>
            <div className="flex-1">
                <h4 className="font-semibold text-slate-800">{title}</h4>
                <p className="text-sm text-slate-500">{description}</p>
            </div>
            <span className="text-xs text-slate-400 whitespace-nowrap">{time}</span>
        </div>
    );
}
