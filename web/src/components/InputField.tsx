
type InputFieldProps = {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  };

function InputField({ label, value, onChange }: InputFieldProps) {
  return (
    <div>
      <p className="form-label">{label}</p>
      <input
        type="text"
        className="input"
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export default InputField;
