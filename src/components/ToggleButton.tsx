import Button from './Button';

interface IToggleButton {
  text: string;
  onClick: () => void;
  value: string | number;
  subtext?: string;
}

const ToggleButton = ({ text, value, onClick, subtext }: IToggleButton) => {
  const isSelected = value === text;

  return (
    <Button
      onlyYellow={false}
      onClick={onClick}
      curve="rounded-xl"
      padding="px-3.5 py-2"
      className={`max-w-fit border transition-all duration-200 text-xs sm:text-sm font-medium ${
        isSelected
          ? "bg-amber-500 text-black border-amber-500 font-semibold shadow-md shadow-amber-500/20 scale-[1.02]"
          : "bg-white/80 dark:bg-gray-800/80 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-amber-400 dark:hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/20"
      }`}
      text={text}
      endIcon={subtext ? <span className="text-[10px] opacity-75">{subtext}</span> : null}
    />
  );
};

export default ToggleButton;
