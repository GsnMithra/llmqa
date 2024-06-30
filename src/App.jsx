import { useEffect, useRef, useState } from "react";
import "./App.css";
import InputField from "./components/InputField";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Logo from "../public/logo.png";
import User from "../public/muserlogo.png";

import NavBar from "./components/NavBar";
import axios from "axios";

function App() {
    const [session, setSession] = useState(
        localStorage.getItem("session") || ""
    );
    const [sessionContext, setSessionContext] = useState([]);
    const [fileName, setFileName] = useState("");
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const notify = (message) => {
        toast.success(message, {
            position: "top-right",
            autoClose: 3000,
            theme: "light",
        });
    };

    const notifyError = (message) => {
        toast.error(message, {
            position: "top-right",
            autoClose: 3000,
            theme: "light",
        });
    };

    const sendQuestion = () => {
        if (search === "") return;
        if (
            session === "" ||
            localStorage.getItem("session") === null ||
            fileName === ""
        ) {
            alert("Please upload a file to start the session.");
            return;
        }
        if (session === "") setSession(localStorage.getItem("session"));

        setLoading(true);

        axios
            .post(`https://llmqa.onrender.com/api/service/question`, {
                session: session,
                question: search,
            })
            .then((response) => {
                const serverSession = response.data.session;
                setSessionContext(serverSession);
                setLoading(false);
            });

        setSearch("");
    };

    const buttonOnClick = () => {
        fileInputRef.current.click();

        fileInputRef.current.onchange = async (e) => {
            const file = e.target.files[0];

            if (file.name.split(".").pop() !== "pdf") {
                notifyError("Please upload a PDF file.");
                return;
            }

            setFileName(file.name);

            const formData = new FormData();
            formData.append("file", file);

            await axios
                .post("https://llmqa.onrender.com/api/service/upload", formData)
                .then((response) => {
                    localStorage.setItem(
                        "session",
                        JSON.stringify(response.data.session)
                    );
                    localStorage.setItem("fileName", JSON.stringify(file.name));
                    setSession(response.data.session);
                    notify("File uploaded successfully!");
                });
        };
    };

    useEffect(() => {
        const localSession = localStorage.getItem("session");
        const localFileName = localStorage.getItem("fileName");

        if (localSession === null) return;
        if (localFileName === null) return;

        setSession(JSON.parse(localSession));
        setFileName(JSON.parse(localFileName));

        if (localSession !== "") {
            axios
                .post(`https://llmqa.onrender.com/api/service/sessions/`, {
                    session: localSession,
                })
                .then((response) => {
                    setSessionContext(response.data.session);
                });
        }
    }, []);

    return (
        <div
            className={`App flex flex-col h-screen w-screen ${
                loading ? "opacity-50 bg-gray-100" : ""
            }`}
        >
            <NavBar
                className="w-[100%] justify-self-start h-[10%]"
                buttonOnClick={buttonOnClick}
                fileInputRef={fileInputRef}
                fileName={fileName}
            />

            {loading && (
                <div role="status" className="absolute top-1/2 left-1/2">
                    <svg
                        aria-hidden="true"
                        className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-green-500"
                        viewBox="0 0 100 101"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                            fill="currentColor"
                        />
                        <path
                            d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                            fill="currentFill"
                        />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </div>
            )}

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                theme="light"
            />

            <div className="overflow-scroll flex items-start justify-center h-[100%] sm:ml-32 sm:mr-32 mt-0 mb-20 p-10 font-normal">
                {
                    <div className="flex flex-col items-start justify-center gap-10">
                        {sessionContext !== null &&
                            sessionContext.length !== 0 &&
                            sessionContext.map((item, index) => (
                                <div
                                    key={index}
                                    className="overflow-auto flex flex-col gap-10"
                                >
                                    <div className="flex flex-row items-center">
                                        <img
                                            src={User}
                                            alt="image"
                                            className="h-[3rem] w-[3rem] mr-[2rem] ml-[0.2rem]"
                                        />
                                        <p className="text-md">
                                            {item.question}
                                        </p>
                                    </div>
                                    <div className="flex flex-row items-center">
                                        <img
                                            src={Logo}
                                            alt="image"
                                            className="h-[3.3rem] w-[3.5rem] mr-[1.8rem]"
                                        />
                                        <p className="text-md">{item.answer}</p>
                                    </div>
                                </div>
                            ))}
                    </div>
                }
            </div>

            <div className="flex items-center justify-center h-[6rem] mt-[-6rem]">
                <InputField
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    searchButton={sendQuestion}
                />
            </div>
        </div>
    );
}

export default App;
