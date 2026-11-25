export type ChildNodeInput = Node | string | null | undefined | false;

export interface ElementOptions<K extends keyof HTMLElementTagNameMap> {
  readonly className?: string;
  readonly text?: string;
  readonly attrs?: Readonly<Record<string, string>>;
  readonly children?: readonly ChildNodeInput[];
  readonly onClick?: (event: MouseEvent) => void;
  readonly onSubmit?: (event: SubmitEvent) => void;
  readonly onChange?: (event: Event) => void;
  readonly type?: K extends 'button' ? 'button' | 'submit' | 'reset' : string;
}

/**
 * XSS-safe DOM element builder. Text is always assigned via textContent / TextNode.
 */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions<K> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  if (options.className) {
    node.className = options.className;
  }
  if (options.text !== undefined) {
    node.textContent = options.text;
  }
  if (options.type && 'type' in node) {
    (node as HTMLButtonElement | HTMLInputElement).type = options.type;
  }
  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      node.setAttribute(key, value);
    }
  }
  if (options.onClick) {
    node.addEventListener('click', options.onClick as EventListener);
  }
  if (options.onSubmit) {
    node.addEventListener('submit', options.onSubmit as EventListener);
  }
  if (options.onChange) {
    node.addEventListener('change', options.onChange);
  }
  if (options.children) {
    for (const child of options.children) {
      if (child === null || child === undefined || child === false) {
        continue;
      }
      node.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }

  return node;
}

export function clearElement(container: HTMLElement): void {
  container.replaceChildren();
}

export function showToast(message: string, variant: 'info' | 'error' = 'info'): void {
  let container = document.querySelector<HTMLElement>('.toast-container');
  if (!container) {
    container = el('div', { className: 'toast-container' });
    document.body.append(container);
  }

  const toast = el('div', {
    className: variant === 'error' ? 'toast toast-error' : 'toast',
    text: message,
  });
  container.append(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3200);
}
