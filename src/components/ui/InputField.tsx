import React from "react";

interface InputFieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled,
  maxLength,
}) => {
  return (
    <div className="relative">
      <input
      name={label}
      id={label}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        maxLength={maxLength}
  placeholder={placeholder ?? " "}
        className="peer w-full px-3 py-4 border-[1.5px] border-[#D9D9D9] rounded-[10px] focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF]
                   text-lg outline-none transition-all disabled:bg-gray-100"
      />
      <label
      htmlFor={label}
        className="absolute cursor-text left-3 -top-2.5 text-gray-500 text-sm transition-all 
                   peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-lg
                   peer-focus:-top-2.5 px-1 bg-white peer-focus:text-sm peer-focus:text-blue-600"
      >
        {label}
      </label>
    </div>
  );
};
