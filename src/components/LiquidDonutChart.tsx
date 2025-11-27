import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

interface LiquidDonutChartProps {
    value: number;
    total: number;
    label?: string;
}

const LiquidDonutChart = ({ value, total, label = "Ready" }: LiquidDonutChartProps) => {
    const percentage = Math.min(100, Math.round((value / total) * 100));

    const data = [
        { name: 'Completed', value: value },
        { name: 'Remaining', value: Math.max(0, total - value) },
    ];

    const COLORS = ['url(#gradient-liquid)', 'rgba(255, 255, 255, 0.1)'];

    return (
        <div className="relative w-full h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <defs>
                        <linearGradient id="gradient-liquid" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#4ade80" stopOpacity={0.8} /> {/* Green-400 */}
                            <stop offset="50%" stopColor="#22d3ee" stopOpacity={1} />   {/* Cyan-400 */}
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8} /> {/* Blue-500 */}
                        </linearGradient>
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={100}
                        startAngle={90}
                        endAngle={-270}
                        dataKey="value"
                        stroke="none"
                        filter="url(#glow)"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>

            {/* Central Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="text-center"
                >
                    <span className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-primary via-accent to-secondary filter drop-shadow-sm">
                        {percentage}%
                    </span>
                    <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider mt-1">
                        {label}
                    </p>
                </motion.div>
            </div>

            {/* Decorative Rings */}
            <div className="absolute inset-0 rounded-full border border-white/5 animate-[spin_10s_linear_infinite]" />
            <div className="absolute inset-4 rounded-full border border-white/5 animate-[spin_15s_linear_infinite_reverse]" />
        </div>
    );
};

export default LiquidDonutChart;
