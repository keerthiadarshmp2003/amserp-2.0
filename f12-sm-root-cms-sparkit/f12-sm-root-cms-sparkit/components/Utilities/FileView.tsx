import CloseIcon from "@mui/icons-material/Close";

interface Iprops {
  link: string;
}

export default function FileView({ link }: Iprops) {
  return (
    <div className="relative p-4 bg-white rounded-lg shadow-md">
      <div className="flex justify-center">
        {link ? (
          link.endsWith(".pdf") ? (
            <embed
              src={link}
              type="application/pdf"
              width="100%"
              height="450px"
              className="border border-gray-300 rounded"
            />
          ) : (
            <img
              src={link}
              alt="Preview"
              className="max-w-full max-h-[450px] border border-gray-300 rounded"
            />
          )
        ) : (
          <p className="text-gray-500">No content available</p>
        )}
      </div>
    </div>
  );
}
