type StatCardProps = {
  title: string;
  value: string;
  bgColor: string;
  textColor: string;
};

function StatCard({ title, value, bgColor, textColor }: StatCardProps) {
  return (
    <div className={`${bgColor} ${textColor} p-6 rounded-lg shadow-sm`}>
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

export default StatCard;
