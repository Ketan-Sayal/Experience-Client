import { useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import { Compass, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
        <Compass className="w-8 h-8" />
      </div>
      <span className="text-xs font-bold uppercase tracking-widest text-amber-500">
        404 • Page Not Found
      </span>
      <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-950 dark:text-white">
        Looks like this trail doesn't exist
      </h1>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md">
        The page you're looking for may have moved or been removed. Let's get you back to exploring experiences.
      </p>
      <div className="flex items-center gap-3 mt-2">
        <Button
          variant="outline"
          text="Go Back"
          startIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate(-1)}
        />
        <Button
          text="Explore Experiences"
          startIcon={<Compass className="w-4 h-4" />}
          onClick={() => navigate("/")}
        />
      </div>
    </div>
  );
};

export default NotFound;
