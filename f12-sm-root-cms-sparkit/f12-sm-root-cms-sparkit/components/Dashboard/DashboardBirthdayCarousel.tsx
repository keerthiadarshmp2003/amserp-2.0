import { Cake } from "@mui/icons-material";
import CountUp from "react-countup";
import "react-multi-carousel/lib/styles.css";

const responsive = {
  superLargeDesktop: {
    breakpoint: { max: 4000, min: 3000 },
    items: 1,
  },
  desktop: {
    breakpoint: { max: 3000, min: 1024 },
    items: 1,
  },
  tablet: {
    breakpoint: { max: 1024, min: 464 },
    items: 1,
  },
  mobile: {
    breakpoint: { max: 464, min: 0 },
    items: 1,
  },
};

export default function DashboardBirthdayCarousel({
  birthday,
}: {
  birthday: string;
}) {
  return (
    <div className="w-full bg-white h-[28vh] mb-5">
      <div className="flex flex-row items-center h-full justify-between px-4 py-4">
        <div className="flex mr-4">
          <span className="items-center px-5 py-5 m-auto bg-blue-200 rounded-full hover:bg-blue-300">
            <Cake className="items-center !w-8 !h-8 m-auto text-blue-500 hover:text-blue-600" />
          </span>
        </div>
        <div className="flex-1 ">
          <div className="text-xl font-medium text-gray-600">
            <CountUp end={Number(birthday)} duration={2.75} delay={0} />
          </div>
          <div className="text-[14px] text-gray-400 ">Birthdays 🎂</div>
        </div>
      </div>
    </div>
  );
}
