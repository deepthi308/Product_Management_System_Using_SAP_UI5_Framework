sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/mandeepology/zcrudapp/model/models",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models, JSONModel) => {
    "use strict";

    return UIComponent.extend("com.mandeepology.zcrudapp.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            this.setModel(new JSONModel(), "oGlobalModel");

            // enable routing
            this.getRouter().initialize();
        }
    });
});