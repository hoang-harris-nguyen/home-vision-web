"use client";

import Link from "next/link";
import { useState } from "react";
import { Flow3Shell } from "./flow3-shell";
import { useFlow3 } from "./flow3-provider";
import { classifyChange } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";

const presets = [
  ["storage", "Nhỏ", "Tăng lưu trữ ở bếp", "Thêm vùng tủ mà không đổi vị trí bếp."],
  ["living", "Trung bình", "Mở rộng không gian sinh hoạt chung", "Điều chỉnh ranh giới bếp–ăn–khách."],
  ["bedroom", "Nền tảng", "Thêm một phòng ngủ", "Thay đổi chương trình không gian và khả năng bố trí."],
] as const;

export function ChangeScreen({ projectId }: { projectId: string }) {
  const { state, dispatch } = useFlow3();
  const [selection, setSelection] = useState<"storage" | "living" | "bedroom" | "custom" | "">("");
  const [custom, setCustom] = useState("");
  const preview = state.changePreview;
  const headingRef = useSurfaceFocus(preview?.id ?? "change-request");

  function submitPreview() {
    if (!selection || (selection === "custom" && !custom.trim())) return;
    dispatch({
      type: "PREVIEW_CHANGE",
      preview: classifyChange(selection, custom, projectId, state.currentProjectVersionId),
    });
  }

  if (preview) {
    const foundational = preview.scope === "FOUNDATIONAL";
    const v2Exists = state.versions.length > 1;
    return (
      <Flow3Shell projectId={projectId} currentStage={3}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Impact preview · Chưa tạo phiên bản</p>
          <h1 ref={headingRef} tabIndex={-1}>{preview.changed[0]}</h1>
          <p>Phân loại: <strong>{preview.scope}</strong> · Lý do: {preview.reasonCode}</p>
        </header>
        <div className={styles.impactGrid}>
          <section><h2>Sẽ thay đổi</h2><ul>{preview.changed.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section><h2>Giữ nguyên</h2><ul>{preview.retained.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section><h2>Tác động và chưa chắc</h2><ul>{[...preview.impacts, ...preview.uncertainties].map((item) => <li key={item}>{item}</li>)}</ul></section>
        </div>
        {foundational ? (
          <div className={styles.foundational}>
            <strong>Không tạo phiên bản và không dùng quota.</strong>
            <p>Cần mở lại: {preview.rebriefGroups.join(", ")}. V1 cùng lịch sử quyết định được giữ nguyên.</p>
          </div>
        ) : (
          <p className={styles.notice}>Chỉ ghi nhận một lượt thay đổi thành công sau khi V2 được tạo. Preview này chưa dùng quota.</p>
        )}
        <div className={styles.actions}>
          <button className={styles.secondary} type="button" onClick={() => dispatch({ type: "CLEAR_CHANGE" })}>Sửa yêu cầu</button>
          {foundational ? (
            <Link className={styles.primary} href={`/projects/${projectId}/home-dna?reopen=family,priorities,site`}>Mở lại Home DNA</Link>
          ) : v2Exists ? (
            <Link className={styles.primary} href={`/projects/${projectId}/versions`}>So sánh V1 và V2</Link>
          ) : (
            <button className={styles.primary} type="button" onClick={() => dispatch({ type: "CREATE_VERSION" })}>Xác nhận và tạo V2</button>
          )}
        </div>
      </Flow3Shell>
    );
  }

  return (
    <Flow3Shell projectId={projectId} currentStage={3}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Controlled change · Một vòng thử</p>
        <h1 ref={headingRef} tabIndex={-1}>Bạn muốn kiểm tra điều gì mà không làm mất quyết định trước?</h1>
        <p>Home Vision phân loại phạm vi trước; chưa tạo phiên bản khi bạn mới mô tả.</p>
      </header>
      <fieldset className={styles.changeChoices}>
        <legend>Chọn một thay đổi</legend>
        {presets.map(([value, scope, title, description]) => (
          <label key={value}>
            <input type="radio" name="change" value={value} checked={selection === value} onChange={() => setSelection(value)} />
            <span><small>{scope}</small><strong>{title}</strong><em>{description}</em></span>
          </label>
        ))}
        <label>
          <input type="radio" name="change" value="custom" checked={selection === "custom"} onChange={() => setSelection("custom")} />
          <span><small>Cần phân loại</small><strong>Mô tả theo cách của bạn</strong><em>Fixture phân loại custom là MEDIUM, không giả vờ hiểu bằng AI.</em></span>
        </label>
      </fieldset>
      {selection === "custom" ? <div className={styles.textField}><label htmlFor="custom-change">Thay đổi muốn kiểm tra</label><textarea id="custom-change" value={custom} maxLength={500} onChange={(event) => setCustom(event.target.value)} /></div> : null}
      <div className={styles.actions}><button className={styles.primary} disabled={!selection || (selection === "custom" && !custom.trim())} type="button" onClick={submitPreview}>Xem phạm vi và tác động</button></div>
    </Flow3Shell>
  );
}
