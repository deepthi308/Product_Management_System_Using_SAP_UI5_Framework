sap.ui.define(
    ["sap/ui/core/mvc/Controller"],
    function (Controller) {
        "use strict"
        return Controller.extend("com.mandeepology.zcrudapp.controller.FirstView", {
            onInit: function () {
                let that = this;
                let oRouter = that.getOwnerComponent().getRouter();
                oRouter.getRoute("RouteSecondView").attachPatternMatched(that._onRouteMatched, that);
            },

            _onRouteMatched: function (oEvent) {
                let that = this;
                let oQueryParameters = oEvent.getParameters("arguments").arguments;
                let sProductIndex = oQueryParameters.productId;
                let oProductModel = that.getOwnerComponent().getModel("oGlobalModel");
                let oProductData = oProductModel.getData();
                let oSingleProdModel = new sap.ui.model.json.JSONModel();
                oSingleProdModel.setData(oProductData[sProductIndex]);
                that.getView().setModel(oSingleProdModel, "oSingleProdModel")
                let oPage = that.getView().byId("idPageDisplay");
                oPage.setTitle(`Display Product (${oProductData[sProductIndex].Name}: ${oProductData[sProductIndex].Description})`)
            },

            onNavToFirstPage: function () {
                let that = this;
                let oRouter = that.getOwnerComponent().getRouter();
                oRouter.navTo("RouteFirstView");
            }
        });
    }
)