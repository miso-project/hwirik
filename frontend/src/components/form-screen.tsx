import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { Hint } from "@/lib/signup-form";
import { Backdrop } from "./backdrop";
import { roundButton } from "./button-styles";
import { Icon } from "./icon";
import { Screen } from "./screen";

type FormScreenProps = { back: string; title: ReactNode; description: string; children: ReactNode };

/** 로그인과 가입 단계가 같이 쓰는 틀 */
export function FormScreen({ back, title, description, children }: FormScreenProps) {
  return (
    <Screen>
      <Backdrop />
      <header className="flex items-center px-4 pt-4">
        <Link href={back} aria-label="뒤로" className={roundButton}>
          <Icon name="back" strokeWidth={2.2} />
        </Link>
      </header>
      <div className="flex flex-col gap-1.5 px-6 pt-[18px]">
        <h1 className="text-3xl leading-tight font-extrabold tracking-[-0.04em]">{title}</h1>
        <p className="text-[15px] leading-normal font-medium text-muted">{description}</p>
      </div>
      {children}
    </Screen>
  );
}

const HINT_TONES: Record<Hint["tone"], string> = { muted: "text-muted", good: "text-good", bad: "text-bad" };

type TextFieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  id: string;
  label: string;
  action?: { name: string; onClick: () => void };
  hint?: Hint;
};

export function TextField({ id, label, action, hint, ...input }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <div className="flex h-[54px] items-center gap-2 rounded-[20px] border-[1.5px] border-line bg-white pr-2 pl-[18px] focus-within:border-coal">
        <input
          id={id}
          aria-describedby={hint && `${id}-hint`}
          className="h-12 min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-placeholder"
          {...input}
        />
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="h-11 flex-none rounded-[15px] bg-sand px-3.5 text-sm font-bold"
          >
            {action.name}
          </button>
        )}
      </div>
      {hint && (
        <span
          id={`${id}-hint`}
          role="status"
          className={`min-h-[18px] text-[13px] leading-[18px] font-semibold ${HINT_TONES[hint.tone]}`}
        >
          {hint.text}
        </span>
      )}
    </div>
  );
}
