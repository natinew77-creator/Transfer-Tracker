import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

interface LiquidDonutChartProps {
    value: number;
    maxValue?: number; // Alias for total
    total?: number;
    label?: string;
    size?: number;
    color?: string;
}

const LiquidDonutChart = ({ value, maxValue, total, label = "Ready", size = 300, color = "#2563EB" }: LiquidDonutChartProps) => {
    const max = maxValue || total || 100;
    const percentage = Math.min(100, Math.round((value / max) * 100));

    const data = [
        { name: 'Completed', value: value },
        { name: 'Remaining', value: Math.max(0, max - value) },
    ];

    const COLORS = [color, 'rgba(255, 255, 255, 0.05)'];

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={size * 0.35}
                        outerRadius={size * 0.45}
                        startAngle={90}
                        endAngle={-270}
                        dataKey="value"
                        stroke="none"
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
                    <span className="text-4xl font-sans font-light text-foreground">
                        {percentage}%
                    </span>
                    <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-2">
                        {label}
                    </p>
                </motion.div>
            </div>

            {/* Decorative Rings - Engineered Look */}
            <div className="absolute inset-0 rounded-full border border-white/5" />
            <div className="absolute inset-[15%] rounded-full border border-white/5 border-dashed opacity-30" />
        </div>
    );
};

export default LiquidDonutChart;
