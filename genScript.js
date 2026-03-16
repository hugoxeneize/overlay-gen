// Add event listeners for all inputs
document.addEventListener('DOMContentLoaded', function () {
    // overlay width
    document.getElementById('overlayWidth').addEventListener('change', generateImage);

    // text color mode
    document.getElementById('textColorMode').addEventListener('change', function() {
        const mode = this.value;
        document.getElementById('singleColorGroup').style.display = mode === 'single' ? 'block' : 'none';
        document.getElementById('dualColorGroup').style.display = mode === 'dual' ? 'block' : 'none';
        generateImage();
    });

    // overlay image
    document.getElementById('overlayImage').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(ev) {
                window.overlayImg = new Image();
                window.overlayImg.onload = generateImage;
                window.overlayImg.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        } else {
            window.overlayImg = null;
            generateImage();
        }
    });

    document.getElementById('clearOverlayImage').addEventListener('click', function() {
        window.overlayImg = null;
        document.getElementById('overlayImage').value = '';
        document.getElementById('overlayImageControls').style.display = 'none';
        generateImage();
    });

    // overlay image position/size sliders
    ['overlayImgX', 'overlayImgY', 'overlayImgW', 'overlayImgH', 'overlayImgOpacity'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', generateImage);
    });

    // Get all input elements
    const inputs = document.querySelectorAll('input');
    inputs.forEach((input) => {
        if (input.type === 'color') {
            input.addEventListener('input', function (e) {
                generateImage();
            });
        } else if (input.type === 'range') {
            input.addEventListener('input', function (e) {
                const numberInput = document.getElementById(e.target.id + 'Number');
                if (numberInput) {
                    numberInput.value = e.target.value;
                    updateSliderBackground(e.target);
                }
                generateImage();
            });
        } else if (input.type === 'number' && input.id.endsWith('Number')) {
            input.addEventListener('input', function (e) {
                const sliderId = e.target.id.replace('Number', '');
                const slider = document.getElementById(sliderId);
                if (slider) {
                    let value = parseInt(e.target.value);
                    value = Math.min(Math.max(value, slider.min), slider.max);
                    e.target.value = value;
                    slider.value = value;
                    updateSliderBackground(slider);
                }
                generateImage();
            });
        } else {
            input.addEventListener('input', handleTextInput);
        }
    });

    document.querySelectorAll('input[type="range"]').forEach(updateSliderBackground);

    document.getElementById('numberStyle').addEventListener('change', generateImage);
    document.getElementById('fontStyle').addEventListener('change', generateImage);

    document.getElementById('colour1Text').value = document.getElementById('colour1').value;
    document.getElementById('colour2Text').value = document.getElementById('colour2').value;
    document.getElementById('colour3Text').value = document.getElementById('colour3').value;
    document.getElementById('colourTextText').value = document.getElementById('colourText').value;

    window.overlayImg = null;

    generateImage();
});

function updateSliderBackground(slider) {
    const value = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.backgroundSize = value + '% 100%';
}

function handleTextInput(e) {
    const inputId = e.target.id;
    if (inputId.endsWith('Text')) {
        const colorPickerId = inputId.replace('Text', '');
        const colorPicker = document.getElementById(colorPickerId);
        const hexColor = e.target.value;
        if (/^#[0-9A-Fa-f]{6}$/.test(hexColor)) {
            colorPicker.value = hexColor;
            generateImage();
        }
    } else {
        generateImage();
    }
}

function getFontStyle() {
    const fontSelect = document.getElementById('fontStyle');
    const [fontFamily, weightStyle] = fontSelect.value.split('-');
    let weight = '400';
    let style = 'normal';
    if (weightStyle.endsWith('i')) {
        weight = weightStyle.slice(0, -1);
        style = 'italic';
    } else {
        weight = weightStyle;
    }
    return { family: fontFamily, weight: weight, style: style };
}

function generateImage() {
    const blocksWide = parseInt(document.getElementById('overlayWidth').value);
    var canvasWidth = parseInt(document.getElementById('canvasWidth').value);
    var canvasHeight = parseInt(document.getElementById('canvasHeight').value);
    var pixels = parseInt(document.getElementById('pixelCount').value);
    var color1 = document.getElementById('colour1').value;
    var color2 = document.getElementById('colour2').value;
    var color3 = document.getElementById('colour3').value;
    var colorText = document.getElementById('colourText').value;
    var colorText2 = document.getElementById('colourText2').value;
    var opacity = parseInt(document.getElementById('opacity').value) || 100;
    var textOpacity = parseInt(document.getElementById('textOpacity').value) || 100;
    var textColorMode = document.getElementById('textColorMode').value;
    const fontStyle = getFontStyle();

    document.getElementById('colour1Text').value = color1.toUpperCase();
    document.getElementById('colour2Text').value = color2.toUpperCase();
    document.getElementById('colour3Text').value = color3.toUpperCase();
    document.getElementById('colourTextText').value = colorText.toUpperCase();

    var canvas = document.getElementById('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    var ctx = canvas.getContext('2d');

    if (canvasWidth <= 0 || canvasHeight <= 0) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 0;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = opacity / 100;

    const pixelWidth = canvasWidth / blocksWide;
    const pixelHeight = canvasHeight / 12;
    const pixelY = canvasHeight / 2 - pixelHeight / 2;

    const textSizePercent = parseInt(document.getElementById('textSize').value) / 100;
    const singleDigitHeight = pixelHeight * textSizePercent;

    function setFont(size) {
        ctx.font = `${fontStyle.style} ${fontStyle.weight} ${size}px "${fontStyle.family}"`;
    }
    setFont(singleDigitHeight);

    function formatNumber(num) {
        num = Math.abs(num);
        if (num < 10) return num.toString();
        return num.toString().split('').join('\n');
    }

    function getTextColor(i, num, fillCol) {
        if (textColorMode === 'single') {
            return colorText;
        } else if (textColorMode === 'dual') {
            // alternate between colorText and colorText2
            return Math.abs(i % 2) === 0 ? colorText : colorText2;
        } else {
            // 'fromsquares' - invert square colors
            if (num % 10 === 0) return colorText;
            return Math.abs(i % 2) === 1 ? color1 : color2;
        }
    }

    for (let i = -pixels; i < pixels; i++) {
        var pixelX = canvasWidth / 2 + i * pixelWidth;
        var num = i < 0 ? Math.abs(i) : i + 1;

        let fillCol = Math.abs(i % 2) === 1 ? color2 : color1;
        if (num % 10 === 0) fillCol = color3;

        ctx.globalAlpha = opacity / 100;
        ctx.fillStyle = fillCol;
        ctx.fillRect(pixelX, pixelY, pixelWidth, pixelHeight);

        var formattedNum = formatNumber(num);

        ctx.globalAlpha = textOpacity / 100;
        ctx.fillStyle = getTextColor(i, num, fillCol);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (num < 10) {
            setFont(singleDigitHeight);
            ctx.fillText(formattedNum, pixelX + pixelWidth / 2, pixelY + pixelHeight / 2);
        } else {
            const numberStyle = document.getElementById('numberStyle').value;

            if (numberStyle === 'stacked') {
                setFont(singleDigitHeight);
                const lines = formattedNum.split('\n');
                const lineHeight = singleDigitHeight;
                const totalHeight = lineHeight * lines.length;
                const startY = pixelY + (pixelHeight - totalHeight) / 2 + lineHeight / 2;
                lines.forEach((line, index) => {
                    ctx.fillText(line, pixelX + pixelWidth / 2, startY + lineHeight * index);
                });
            } else if (numberStyle === 'slackow') {
                const digits = num.toString().split('');
                const lastDigit = num % 10;
                if (lastDigit !== 0) {
                    setFont(singleDigitHeight);
                    ctx.fillText(String(lastDigit), pixelX + pixelWidth / 2, pixelY + pixelHeight / 2);
                } else {
                    setFont(singleDigitHeight);
                    const lines = [digits[0], digits[1]];
                    const lineHeight = singleDigitHeight;
                    const totalHeight = lineHeight * lines.length;
                    const startY = pixelY + (pixelHeight - totalHeight) / 2 + lineHeight / 2;
                    lines.forEach((line, index) => {
                        ctx.fillText(line, pixelX + pixelWidth / 2, startY + lineHeight * index);
                    });
                }
            } else {
                const digits = num.toString().split('');
                setFont(singleDigitHeight);
                ctx.fillText(digits[1], pixelX + pixelWidth / 2, pixelY + pixelHeight / 2);
                const smallDigitHeight = singleDigitHeight * 0.6;
                setFont(smallDigitHeight);
                ctx.fillText(digits[0], pixelX + pixelWidth / 2, pixelY + pixelHeight / 2 - singleDigitHeight * 0.7);
                setFont(singleDigitHeight);
            }
        }

        ctx.globalAlpha = opacity / 100;
    }

    // crosshair
    ctx.globalAlpha = 1;
    var crosshairWidth = 0.003125 * canvasWidth;
    var crosshairX = canvasWidth / 2 - crosshairWidth;
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(crosshairX, 0, crosshairWidth, canvasHeight);

    // overlay image on top
    if (window.overlayImg) {
        document.getElementById('overlayImageControls').style.display = 'block';
        const imgX = parseInt(document.getElementById('overlayImgX').value) || 0;
        const imgY = parseInt(document.getElementById('overlayImgY').value) || 0;
        const imgW = parseInt(document.getElementById('overlayImgW').value) || 100;
        const imgH = parseInt(document.getElementById('overlayImgH').value) || 100;
        const imgOp = parseInt(document.getElementById('overlayImgOpacity').value) || 100;
        ctx.globalAlpha = imgOp / 100;
        ctx.drawImage(window.overlayImg, imgX, imgY, imgW, imgH);
        ctx.globalAlpha = 1;
    }

    var cropLeft   = 'Left: '   + (canvasWidth  - blocksWide)  / 2;
    var cropRight  = 'Right: '  + (canvasWidth  - blocksWide)  / 2;
    var cropTop    = 'Top: '    + (canvasHeight - 580) / 2;
    var cropBottom = 'Bottom: ' + (canvasHeight - 580) / 2;

    document.getElementById('cropLeft').innerHTML = cropLeft;
    document.getElementById('cropRight').innerHTML = cropRight;
    document.getElementById('cropTop').innerHTML = cropTop;
    document.getElementById('cropBottom').innerHTML = cropBottom;

    document.getElementById('downloadBtn').disabled = false;
}

function downloadImage() {
    var canvas = document.getElementById('canvas');
    var link = document.createElement('a');
    link.href = canvas.toDataURL();
    link.download = 'overlay.png';
    link.click();
}
