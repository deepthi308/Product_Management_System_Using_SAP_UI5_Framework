/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["com/mandeepology/zcrudapp/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
