import Link from "next/link";
import type { Locale } from "@/features/shell/preferences";
import { architectureCopy, destinations } from "./copy";
import styles from "./ArchitecturePanelStyles.module.css";

export default function ArchitecturePanel({ locale }: { locale: Locale }) {
  const copy = architectureCopy[locale];
  return (
    <details className={styles.panel}>
      <summary className={styles.heading}>
        <h2><span>{copy.section}</span>{copy.title}</h2>
      </summary>
      <div className={styles.steps}>
        {destinations.map(({ id, href }) => {
          const step = copy.steps[id];
          return (
            <details className={styles.step} name="foster-architecture-step" key={id} open={id === "device"}>
              <summary>{step.title}</summary>
              <div className={styles.detail}>
                <p>{step.body}</p>
                <Link href={href} prefetch={false}>{step.action}</Link>
              </div>
            </details>
          );
        })}
      </div>
    </details>
  );
}
