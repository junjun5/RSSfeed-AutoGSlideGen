/**
 * Design Constants
 */
const DESIGN = {
    COLOR: {
        PRIMARY: { rgbColor: { red: 1.0, green: 1.0, blue: 1.0 } }, // White background
        SECONDARY: { rgbColor: { red: 0.3, green: 0.3, blue: 0.3 } }, // Dark Gray
        ACCENT: { rgbColor: { red: 0.0, green: 0.2, blue: 0.6 } }, // Deep Blue
        TEXT: { rgbColor: { red: 0.0, green: 0.0, blue: 0.0 } }, // Black
        GOOGLE_BLUE: { rgbColor: { red: 0.2588, green: 0.5216, blue: 0.9569 } },
        GOOGLE_RED: { rgbColor: { red: 0.9176, green: 0.2627, blue: 0.2078 } },
        GOOGLE_YELLOW: { rgbColor: { red: 0.9843, green: 0.7373, blue: 0.0196 } },
        GOOGLE_GREEN: { rgbColor: { red: 0.2039, green: 0.6588, blue: 0.3255 } },
    },
    FONT: 'Inter',
    PAGE_SIZE: { width: { magnitude: 720, unit: 'PT' }, height: { magnitude: 405, unit: 'PT' } } // 16:9
};

/**
 * Creates a Title Slide
 * @param {string} slideId 
 * @param {string} title 
 * @param {string} subtitle 
 * @returns {Array} List of requests
 */
function createTitleSlide(slideId, title, subtitle) {
    const titleId = `${slideId}_title`;
    const subtitleId = `${slideId}_subtitle`;

    return [
        {
            createSlide: {
                objectId: slideId,
                insertionIndex: '0',
                slideLayoutReference: { predefinedLayout: 'BLANK' }
            }
        },
        // Background Shape
        {
            createShape: {
                objectId: `${slideId}_bg`,
                shapeType: 'RECTANGLE',
                elementProperties: {
                    pageObjectId: slideId,
                    size: DESIGN.PAGE_SIZE,
                    transform: { scaleX: 1, scaleY: 1, translateX: 0, translateY: 0, unit: 'PT' }
                }
            }
        },
        {
            updateShapeProperties: {
                objectId: `${slideId}_bg`,
                shapeProperties: {
                    shapeBackgroundFill: { solidFill: { color: DESIGN.COLOR.PRIMARY } },
                    outline: { propertyState: 'NOT_RENDERED' }
                },
                fields: 'shapeBackgroundFill.solidFill,outline'
            }
        },
        // Title
        {
            createShape: {
                objectId: titleId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 600, unit: 'PT' }, height: { magnitude: 100, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 60, translateY: 120, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: titleId, text: title } },
        {
            updateTextStyle: {
                objectId: titleId,
                style: { fontSize: { magnitude: 36, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.TEXT }, bold: true },
                fields: 'fontSize,foregroundColor,bold'
            }
        },
        {
            updateParagraphStyle: {
                objectId: titleId,
                style: { alignment: 'CENTER' },
                fields: 'alignment'
            }
        },
        {
            updateShapeProperties: {
                objectId: titleId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        },
        // Subtitle
        {
            createShape: {
                objectId: subtitleId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 600, unit: 'PT' }, height: { magnitude: 50, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 60, translateY: 230, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: subtitleId, text: subtitle } },
        {
            updateTextStyle: {
                objectId: subtitleId,
                style: { fontSize: { magnitude: 18, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY } },
                fields: 'fontSize,foregroundColor'
            }
        },
        {
            updateParagraphStyle: {
                objectId: subtitleId,
                style: { alignment: 'CENTER' },
                fields: 'alignment'
            }
        },
        {
            updateShapeProperties: {
                objectId: subtitleId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        }
    ];
}

/**
 * Creates a Rich Single Slide (Japanese Split Layout)
 * @param {string} slideId 
 * @param {string} title 
 * @param {string} description 
 * @param {Array<string>} useCases 
 * @param {string} [imageUrl] Optional image/GIF URL
 * @param {string} [blogLink] Optional link to the blog post
 * @param {string} [cleanupId] Optional ID of a blank slide to delete
 * @returns {Array} List of requests
 */
function createRichSingleSlide(slideId, title, description, useCases, imageUrl, blogLink, cleanupId) {
    const titleId = `${slideId}_title`;
    const descId = `${slideId}_desc`;
    const ucHeaderId = `${slideId}_uc_header`;
    const ucId = `${slideId}_uc`;
    const linkId = `${slideId}_link`;
    const imageId = `${slideId}_image`;
    const brandingTopId = `${slideId}_brand_top`;
    const brandingBottomId = `${slideId}_brand_bottom`;

    const requests = [
        {
            createSlide: {
                objectId: slideId,
                insertionIndex: '0',
                slideLayoutReference: { predefinedLayout: 'BLANK' }
            }
        },
        // Background
        {
            createShape: {
                objectId: `${slideId}_bg`,
                shapeType: 'RECTANGLE',
                elementProperties: {
                    pageObjectId: slideId,
                    size: DESIGN.PAGE_SIZE,
                    transform: { scaleX: 1, scaleY: 1, translateX: 0, translateY: 0, unit: 'PT' }
                }
            }
        },
        {
            updateShapeProperties: {
                objectId: `${slideId}_bg`,
                shapeProperties: {
                    shapeBackgroundFill: { solidFill: { color: DESIGN.COLOR.PRIMARY } },
                    outline: { propertyState: 'NOT_RENDERED' }
                },
                fields: 'shapeBackgroundFill.solidFill,outline'
            }
        },
        // Top Right: Proprietary + Confidential (Smaller)
        {
            createShape: {
                objectId: brandingTopId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 200, unit: 'PT' }, height: { magnitude: 30, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 500, translateY: 10, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: brandingTopId, text: 'Proprietary + Confidential' } },
        {
            updateTextStyle: {
                objectId: brandingTopId,
                style: { fontSize: { magnitude: 8, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY } },
                fields: 'fontSize,foregroundColor'
            }
        },
        {
            updateParagraphStyle: {
                objectId: brandingTopId,
                style: { alignment: 'END' },
                fields: 'alignment'
            }
        },
        {
            updateShapeProperties: {
                objectId: brandingTopId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        },
        // Title (Full Width)
        {
            createShape: {
                objectId: titleId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 660, unit: 'PT' }, height: { magnitude: 60, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 30, translateY: 40, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: titleId, text: title } },
        {
            updateTextStyle: {
                objectId: titleId,
                style: { fontSize: { magnitude: 28, unit: 'PT' }, bold: true, foregroundColor: { opaqueColor: DESIGN.COLOR.TEXT } },
                fields: 'fontSize,bold,foregroundColor'
            }
        },
        {
            updateShapeProperties: {
                objectId: titleId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        }
    ];

    // Layout Logic
    if (imageUrl) {
        // Layout WITH Image
        const leftX = 40;
        const rightX = 390;
        const contentWidth = 330;

        // Description (Slightly larger text)
        requests.push({
            createShape: {
                objectId: descId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: contentWidth, unit: 'PT' }, height: { magnitude: 110, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: leftX, translateY: 110, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: descId, text: description } }, {
            updateTextStyle: {
                objectId: descId,
                style: { fontSize: { magnitude: 14, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY } },
                fields: 'fontSize,foregroundColor'
            }
        }, {
            updateShapeProperties: {
                objectId: descId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });

        // Use Case Header & List
        requests.push({
            createShape: {
                objectId: ucHeaderId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: contentWidth, unit: 'PT' }, height: { magnitude: 30, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: leftX, translateY: 240, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: ucHeaderId, text: "ユースケース:" } }, {
            updateTextStyle: {
                objectId: ucHeaderId,
                style: { fontSize: { magnitude: 16, unit: 'PT' }, bold: true },
                fields: 'fontSize,bold'
            }
        }, {
            updateShapeProperties: {
                objectId: ucHeaderId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });

        requests.push({
            createShape: {
                objectId: ucId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: contentWidth - 20, unit: 'PT' }, height: { magnitude: 90, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: leftX + 10, translateY: 270, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: ucId, text: useCases.join('\n') } }, {
            updateTextStyle: {
                objectId: ucId,
                style: { fontSize: { magnitude: 12, unit: 'PT' } },
                fields: 'fontSize'
            }
        }, {
            createParagraphBullets: {
                objectId: ucId,
                bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
                textRange: { type: 'ALL' }
            }
        }, {
            updateShapeProperties: {
                objectId: ucId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });

        // Image
        requests.push({
            createImage: {
                objectId: imageId,
                url: imageUrl,
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 300, unit: 'PT' }, height: { magnitude: 240, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: rightX, translateY: 115, unit: 'PT' }
                }
            }
        });

    } else {
        // Layout WITHOUT Image
        const leftX = 40;
        const rightX = 380;
        const halfWidth = 320;

        // Description (Left, larger text)
        requests.push({
            createShape: {
                objectId: descId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: halfWidth, unit: 'PT' }, height: { magnitude: 250, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: leftX, translateY: 110, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: descId, text: description } }, {
            updateTextStyle: {
                objectId: descId,
                style: { fontSize: { magnitude: 16, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY } },
                fields: 'fontSize,foregroundColor'
            }
        }, {
            updateShapeProperties: {
                objectId: descId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });

        // Use Case Header & List (Right)
        requests.push({
            createShape: {
                objectId: ucHeaderId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: halfWidth, unit: 'PT' }, height: { magnitude: 30, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: rightX, translateY: 110, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: ucHeaderId, text: "ユースケース:" } }, {
            updateTextStyle: {
                objectId: ucHeaderId,
                style: { fontSize: { magnitude: 18, unit: 'PT' }, bold: true },
                fields: 'fontSize,bold'
            }
        }, {
            updateShapeProperties: {
                objectId: ucHeaderId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });

        requests.push({
            createShape: {
                objectId: ucId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: halfWidth - 20, unit: 'PT' }, height: { magnitude: 200, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: rightX + 10, translateY: 150, unit: 'PT' }
                }
            }
        }, { insertText: { objectId: ucId, text: useCases.join('\n') } }, {
            updateTextStyle: {
                objectId: ucId,
                style: { fontSize: { magnitude: 14, unit: 'PT' } },
                fields: 'fontSize'
            }
        }, {
            createParagraphBullets: {
                objectId: ucId,
                bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
                textRange: { type: 'ALL' }
            }
        }, {
            updateShapeProperties: {
                objectId: ucId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });
    }

    // Google Color Bar at the bottom
    const barHeight = 4;
    const barY = DESIGN.PAGE_SIZE.height.magnitude - barHeight;
    const segmentWidth = DESIGN.PAGE_SIZE.width.magnitude / 4;
    const googleColors = [DESIGN.COLOR.GOOGLE_BLUE, DESIGN.COLOR.GOOGLE_RED, DESIGN.COLOR.GOOGLE_YELLOW, DESIGN.COLOR.GOOGLE_GREEN];

    googleColors.forEach((color, i) => {
        const segmentId = `${slideId}_bar_${i}`;
        requests.push({
            createShape: {
                objectId: segmentId,
                shapeType: 'RECTANGLE',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: segmentWidth, unit: 'PT' }, height: { magnitude: barHeight, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: i * segmentWidth, translateY: barY, unit: 'PT' }
                }
            }
        }, {
            updateShapeProperties: {
                objectId: segmentId,
                shapeProperties: {
                    shapeBackgroundFill: { solidFill: { color } },
                    outline: { propertyState: 'NOT_RENDERED' }
                },
                fields: 'shapeBackgroundFill.solidFill,outline'
            }
        });
    });

    // Bottom Left: Google Workspace branding (Shifted up slightly)
    requests.push({
        createShape: {
            objectId: brandingBottomId,
            shapeType: 'TEXT_BOX',
            elementProperties: {
                pageObjectId: slideId,
                size: { width: { magnitude: 200, unit: 'PT' }, height: { magnitude: 30, unit: 'PT' } },
                transform: { scaleX: 1, scaleY: 1, translateX: 30, translateY: 365, unit: 'PT' }
            }
        }
    }, { insertText: { objectId: brandingBottomId, text: 'Google Workspace' } }, {
        updateTextStyle: {
            objectId: brandingBottomId,
            style: { fontSize: { magnitude: 11, unit: 'PT' }, foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY } },
            fields: 'fontSize,foregroundColor'
        }
    }, {
        updateShapeProperties: {
            objectId: brandingBottomId,
            shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
            fields: 'outline'
        }
    });

    // Footer: Blog Link (Subtle, clickable, shifted up slightly)
    if (blogLink) {
        const secureLink = blogLink.replace('http://', 'https://');
        requests.push({
            createShape: {
                objectId: linkId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 400, unit: 'PT' }, height: { magnitude: 20, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 290, translateY: 370, unit: 'PT' }
                }
            }
        }, {
            insertText: { objectId: linkId, text: secureLink }
        }, {
            updateTextStyle: {
                objectId: linkId,
                style: {
                    fontSize: { magnitude: 7, unit: 'PT' },
                    foregroundColor: { opaqueColor: DESIGN.COLOR.SECONDARY },
                    underline: true,
                    link: { url: secureLink }
                },
                fields: 'fontSize,foregroundColor,underline,link'
            }
        }, {
            updateParagraphStyle: {
                objectId: linkId,
                style: { alignment: 'END' },
                fields: 'alignment'
            }
        }, {
            updateShapeProperties: {
                objectId: linkId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        });
    }

    // Cleanup redundant slide if provided
    if (cleanupId) {
        requests.push({
            deleteObject: { objectId: cleanupId }
        });
    }

    return requests;
}

/**
 * Creates a Bullet Slide (Simplified)
 * @param {string} slideId 
 * @param {string} title 
 * @param {Array<string>} points 
 * @returns {Array} List of requests
 */
function createBulletSlide(slideId, title, points) {
    const titleId = `${slideId}_title`;
    const bodyId = `${slideId}_body`;

    return [
        {
            createSlide: {
                objectId: slideId,
                insertionIndex: '0',
                slideLayoutReference: { predefinedLayout: 'BLANK' }
            }
        },
        // Background
        {
            createShape: {
                objectId: `${slideId}_bg`,
                shapeType: 'RECTANGLE',
                elementProperties: {
                    pageObjectId: slideId,
                    size: DESIGN.PAGE_SIZE,
                    transform: { scaleX: 1, scaleY: 1, translateX: 0, translateY: 0, unit: 'PT' }
                }
            }
        },
        {
            updateShapeProperties: {
                objectId: `${slideId}_bg`,
                shapeProperties: {
                    shapeBackgroundFill: { solidFill: { color: DESIGN.COLOR.PRIMARY } },
                    outline: { propertyState: 'NOT_RENDERED' }
                },
                fields: 'shapeBackgroundFill.solidFill,outline'
            }
        },
        {
            createShape: {
                objectId: titleId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 660, unit: 'PT' }, height: { magnitude: 50, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 30, translateY: 40, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: titleId, text: title } },
        {
            updateTextStyle: {
                objectId: titleId,
                style: { fontSize: { magnitude: 24, unit: 'PT' }, bold: true, foregroundColor: { opaqueColor: DESIGN.COLOR.TEXT } },
                fields: 'fontSize,bold,foregroundColor'
            }
        },
        {
            updateShapeProperties: {
                objectId: titleId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        },
        {
            createShape: {
                objectId: bodyId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: slideId,
                    size: { width: { magnitude: 660, unit: 'PT' }, height: { magnitude: 250, unit: 'PT' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: 30, translateY: 100, unit: 'PT' }
                }
            }
        },
        { insertText: { objectId: bodyId, text: points.join('\n') } },
        {
            updateTextStyle: {
                objectId: bodyId,
                style: { fontSize: { magnitude: 18, unit: 'PT' } },
                fields: 'fontSize'
            }
        },
        {
            createParagraphBullets: {
                objectId: bodyId,
                bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
                textRange: { type: 'ALL' }
            }
        },
        {
            updateShapeProperties: {
                objectId: bodyId,
                shapeProperties: { outline: { propertyState: 'NOT_RENDERED' } },
                fields: 'outline'
            }
        }
    ];
}

module.exports = {
    DESIGN,
    createTitleSlide,
    createBulletSlide,
    createRichSingleSlide
};
