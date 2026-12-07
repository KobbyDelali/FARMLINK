export default function StatCard({ label, value, icon: Icon, color = 'text-forest' }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-xl p-3 bg-cream ${color}`}>
        {Icon && <Icon size={22} />}
      </div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}