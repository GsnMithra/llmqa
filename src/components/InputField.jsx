/* eslint-disable react/prop-types */
import Send from "../../public/send.png";

function InputField(props) {
    return (
        <div className="flex items-center justify-center drop-shadow-sm ml-[-20px] w-[90%]">
            <input
                className="border border-gray-200 py-2 px-4 rounded-lg text-sm h-[3.5rem] w-full bg-gray-50 focus:ring-2 focus:ring-green-600 focus:border-transparent outline-none"
                type="text"
                value={props.value}
                onChange={props.onChange}
                placeholder="Send a message..."
                onKeyDown={(e) => {
                    if (e.key === "Enter") props.searchButton();
                }}
            />
            <img
                src={Send}
                alt="send"
                onClick={props.searchButton}
                className="h-4 cursor-pointer ml-[-30px] opacity-70"
            />
        </div>
    );
}

export default InputField;
