interface CourseCardProps {
  image: string;
  title: string;
  level: string;
  levelColor: string;
  completed: number;
  total: number;
  progress: number;
}

const CourseCard = ({ image, title, level, levelColor, completed, total, progress }: CourseCardProps) => {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg hover:shadow-black/5 transition-shadow active:scale-[0.98]">
      <div className="relative h-40 overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white ${levelColor}`}>
          {level}
        </span>
      </div>
      <div className="p-4">
        <h4 className="font-semibold text-sm text-card-foreground leading-snug">{title}</h4>
        <p className="text-xs text-muted-foreground mt-1">{completed} / {total} Lessons completed</p>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-medium text-muted-foreground">Progress</span>
            <span className="font-semibold text-card-foreground">{progress}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
