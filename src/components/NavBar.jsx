/* eslint-disable react/prop-types */
import Logo from "../../public/aiplanet.png";
import UploadPlus from "../../public/upload.png";

function NavBar(props) {
    return (
        <nav className="flex bg-white drop-shadow-md p-5 items-center justify-center gap-5">
            <img src={Logo} alt="google" className="h-12 mr-auto" />
            <input type="file" className="hidden" ref={props.fileInputRef} />

            {props.fileName !== "" && (
                <div className="flex items-center text-green-700">
                    {props.fileName}
                </div>
            )}
            <button
                className="bg-white border border-black py-2 px-4 rounded-xl text-sm sm:h-10 sm:w-40 flex items-center justify-center"
                onClick={props.buttonOnClick}
            >
                <img
                    src={UploadPlus}
                    alt="upload"
                    className="h-5 inline sm:mr-3"
                />
                <div className="hidden sm:flex">Upload PDF</div>
            </button>
        </nav>
    );
}

export default NavBar;
