import { useState } from "react";
import { SelectField } from "@/components/ui/select-field";

const provinces: readonly (readonly [string, string])[] = [
  ["hcm", "TP. Hồ Chí Minh"],
  ["hn", "Hà Nội"],
  ["dn", "Đà Nẵng"],
  ["ct", "Cần Thơ"],
  ["hp", "Hải Phòng"],
];

export const Default = () => {
  const [value, setValue] = useState("hcm");
  return (
    <div style={{ maxWidth: 360 }}>
      <SelectField id="province" label="Tỉnh / Thành phố" placeholder="Chọn khu vực" value={value} options={provinces} onChange={setValue} />
    </div>
  );
};

export const Empty = () => {
  const [value, setValue] = useState("");
  return (
    <div style={{ maxWidth: 360 }}>
      <SelectField id="province-empty" label="Tỉnh / Thành phố" placeholder="Chọn khu vực" value={value} options={provinces} onChange={setValue} />
    </div>
  );
};

export const Invalid = () => {
  const [value, setValue] = useState("");
  return (
    <div style={{ maxWidth: 360 }}>
      <SelectField id="province-invalid" label="Tỉnh / Thành phố" placeholder="Chọn khu vực" value={value} options={provinces} invalid onChange={setValue} />
    </div>
  );
};
