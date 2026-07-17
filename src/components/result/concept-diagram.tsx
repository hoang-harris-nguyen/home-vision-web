import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import { useId } from "react";
import type { DiagramState } from "./result-flow-model";
import styles from "./flow3.module.css";
export function ConceptDiagram({ diagram }: { diagram: DiagramState }) {
  const id = useId().replaceAll(":", "");
  const titleId = `${id}-diagram-title`;
  const descriptionId = `${id}-diagram-description`;
  const positions = Object.fromEntries(
    diagram.zones.map((zone, index) => [
      zone.id,
      {
        x: index % 2 === 0 ? 36 : 306,
        y: 36 + Math.floor(index / 2) * 110,
        width: 238,
        height: 74,
      },
    ]),
  );
  const viewBoxHeight =
    74 + 72 + Math.floor((diagram.zones.length - 1) / 2) * 110;
  return (
    <figure className={styles.diagramFigure}>
      <div className={styles.diagramLabels}>
        <strong>Concept-only</strong>
        <span>{viRuntimeCopy["components_result_conceptDiagram.copy001"]}</span>
      </div>
      <svg
        className={styles.diagram}
        viewBox={`0 0 580 ${viewBoxHeight}`}
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <title id={titleId}>
          {viRuntimeCopy["components_result_conceptDiagram.copy002"]}
        </title>
        <desc id={descriptionId}>
          {viRuntimeCopy["components_result_conceptDiagram.copy003"]}
        </desc>
        {diagram.relationships.map((relationship) => {
          const from = positions[relationship.fromZoneId];
          const to = positions[relationship.toZoneId];
          if (!from || !to) return null;
          return (
            <line
              key={`${relationship.fromZoneId}-${relationship.toZoneId}`}
              x1={from.x + from.width / 2}
              y1={from.y + from.height / 2}
              x2={to.x + to.width / 2}
              y2={to.y + to.height / 2}
              data-kind={relationship.kind}
            />
          );
        })}
        {diagram.zones.map((zone) => {
          const position = positions[zone.id];
          if (!position) return null;
          return (
            <g
              key={zone.id}
              data-role={zone.role}
              data-requirement-refs={zone.requirementRefs.join(",")}
            >
              <rect {...position} rx="3" />
              <text
                x={position.x + 16}
                y={position.y + position.height / 2 + 5}
              >
                {zone.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <strong>
          {viRuntimeCopy["components_result_conceptDiagram.copy004"]}
        </strong>{" "}
        {diagram.assumptions.join(" ")}
      </figcaption>
    </figure>
  );
}
