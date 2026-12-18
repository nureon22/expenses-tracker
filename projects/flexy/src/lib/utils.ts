/** Convert a string to Title Case */
export function titleCase(str: string) {
  return str
    .split(' ')
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(' ');
}

export function onClickOutside(element: Element, callback: (target: Element) => void) {
  if (typeof document != 'object') {
    return;
  }

  document.addEventListener('click', (event) => {
    if (event.target instanceof Element) {
      if (!isChildOf(event.target, element)) {
        callback(event.target);
      }
    }
  });
}

export function isChildOf(child: Node, parent: Node) {
  let element: Node | null = child;
  let count = 0;

  while (element) {
    if (parent.isSameNode(element)) {
      return true;
    }
    element = element.parentNode;

    if (count++ > 100) {
      return false;
    }
  }
  return false;
}
