export function disableGoogleMapsFonts() {
	const head = document.head;

	const originalInsertBefore = head.insertBefore.bind(head);
	const originalAppendChild = head.appendChild.bind(head);

	function shouldBlock(node: Node) {
		return node instanceof HTMLLinkElement && node.href.includes('fonts.googleapis.com');
	}

	head.insertBefore = ((newNode, referenceNode) => {
		if (shouldBlock(newNode)) return newNode;

		return originalInsertBefore(newNode, referenceNode);
	}) as typeof head.insertBefore;

	head.appendChild = ((node) => {
		if (shouldBlock(node)) return node;

		return originalAppendChild(node);
	}) as typeof head.appendChild;
}
