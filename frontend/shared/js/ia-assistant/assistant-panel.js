(function () {
    "use strict";

    const widget = document.querySelector(".ia-assistant-widget");
    const launcher = document.getElementById("ia-assistant-launcher");
    if (!widget || !launcher) {
        return;
    }

    const mapContainer = widget.parentElement;
    const assistantWindow = widget.querySelector("#ia-assistant-window");
    const closeButton = widget.querySelector("#ia-assistant-close");
    const pet = widget.querySelector("#ia-assistant-pet");
    const prompt = widget.querySelector("#ia-assistant-prompt");
    const form = widget.querySelector("#ia-assistant-form");
    const demoNote = widget.querySelector("#ia-assistant-demo-note");
    const answerDetails = widget.querySelector(".ia-assistant__answer-details");
    let activePointerId = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let hasBeenMoved = false;

    function setOpen(isOpen) {
        assistantWindow.hidden = !isOpen;
        launcher.setAttribute("aria-expanded", String(isOpen));
        launcher.setAttribute(
            "aria-label",
            isOpen ? "Cerrar T.A.L.I.A." : "Abrir T.A.L.I.A."
        );

        if (isOpen) {
            constrainWidget();
            closeButton.focus();
        } else {
            launcher.focus();
        }
    }

    function setPanelMaxHeight(top, mapHeight) {
        const maxTop = Math.max(0, mapHeight - 300);
        const boundedTop = Math.max(0, Math.min(top, maxTop));
        assistantWindow.style.maxHeight =
            `${Math.min(512, Math.max(120, mapHeight - boundedTop - 8))}px`;
        return boundedTop;
    }

    function setWidgetPosition(left, top) {
        const mapBounds = mapContainer.getBoundingClientRect();
        const widgetWidth = widget.getBoundingClientRect().width;
        const maxLeft = Math.max(0, mapBounds.width - widgetWidth);
        const boundedTop = setPanelMaxHeight(top, mapBounds.height);

        widget.style.left = `${Math.max(0, Math.min(left, maxLeft))}px`;
        widget.style.top = `${boundedTop}px`;
        widget.style.right = "auto";
        widget.style.bottom = "auto";
        widget.style.transform = "none";
        hasBeenMoved = true;
    }

    function constrainWidget() {
        const widgetBounds = widget.getBoundingClientRect();
        const mapBounds = mapContainer.getBoundingClientRect();
        const top = widget.style.top
            ? Number.parseFloat(widget.style.top)
            : widgetBounds.top - mapBounds.top;

        if (hasBeenMoved) {
            setWidgetPosition(Number.parseFloat(widget.style.left), top);
            return;
        }

        const boundedTop = setPanelMaxHeight(top, mapBounds.height);
        if (boundedTop !== top) {
            widget.style.top = `${boundedTop}px`;
        }
    }

    function moveWidgetByKeyboard(event) {
        const movement = {
            ArrowUp: [0, -16],
            ArrowDown: [0, 16],
            ArrowLeft: [-16, 0],
            ArrowRight: [16, 0]
        }[event.key];

        if (!movement) {
            return;
        }

        event.preventDefault();

        if (!widget.style.left || !widget.style.top) {
            const widgetBounds = widget.getBoundingClientRect();
            const mapBounds = mapContainer.getBoundingClientRect();
            setWidgetPosition(
                widgetBounds.left - mapBounds.left,
                widgetBounds.top - mapBounds.top
            );
        }

        const currentLeft = Number.parseFloat(widget.style.left) || 0;
        const currentTop = Number.parseFloat(widget.style.top) || 0;
        setWidgetPosition(currentLeft + movement[0], currentTop + movement[1]);
    }

    launcher.addEventListener("click", () => {
        setOpen(assistantWindow.hidden);
    });

    closeButton.addEventListener("click", () => {
        setOpen(false);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !assistantWindow.hidden) {
            setOpen(false);
        }
    });

    pet.addEventListener("pointerdown", event => {
        if (event.button !== 0 || assistantWindow.hidden) {
            return;
        }

        const widgetBounds = widget.getBoundingClientRect();
        const mapBounds = mapContainer.getBoundingClientRect();
        dragOffsetX = event.clientX - widgetBounds.left;
        dragOffsetY = event.clientY - widgetBounds.top;
        activePointerId = event.pointerId;
        setWidgetPosition(
            widgetBounds.left - mapBounds.left,
            widgetBounds.top - mapBounds.top
        );
        pet.classList.add("is-dragging");
        pet.focus();
        pet.setPointerCapture(event.pointerId);
        event.preventDefault();
    });

    pet.addEventListener("pointermove", event => {
        if (event.pointerId !== activePointerId) {
            return;
        }

        const mapBounds = mapContainer.getBoundingClientRect();
        setWidgetPosition(
            event.clientX - mapBounds.left - dragOffsetX,
            event.clientY - mapBounds.top - dragOffsetY
        );
    });

    function finishDragging(event) {
        if (event.pointerId !== activePointerId) {
            return;
        }

        activePointerId = null;
        pet.classList.remove("is-dragging");
        if (pet.hasPointerCapture(event.pointerId)) {
            pet.releasePointerCapture(event.pointerId);
        }
    }

    pet.addEventListener("pointerup", finishDragging);
    pet.addEventListener("pointercancel", finishDragging);
    pet.addEventListener("keydown", moveWidgetByKeyboard);

    window.addEventListener("resize", () => {
        if (!assistantWindow.hidden) {
            constrainWidget();
        }
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!prompt.value.trim()) {
            prompt.focus();
            return;
        }

        demoNote.textContent =
            "Vista de concepto: la consulta no se envió; la respuesta inferior es solo un ejemplo.";
        answerDetails.open = true;
    });
})();
