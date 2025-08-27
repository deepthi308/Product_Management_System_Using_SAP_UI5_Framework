sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/BusyDialog",
    "sap/m/MessageBox"
], (Controller, JSONModel, Filter, FilterOperator, BusyDialog, MessageBox) => {
    "use strict";

    return Controller.extend("com.mandeepology.zcrudapp.controller.FirstView", {
        onInit: function () {
            let that = this;
            let searchFields = {
                ID: "",
                Name: "",
                Description: "",
                Price: "",
                Rating: ""

            };
            let oSearchModel = new JSONModel();
            oSearchModel.setData(searchFields);
            that.getView().setModel(oSearchModel, "oSearchModel");

            let productSchema = {
                "ID": "",
                "Name": "",
                "Description": "",
                "ReleaseDate": null,
                "DiscontinuedDate": null,
                "Rating": "",
                "Price": ""
            };
            let oProductCreateModel = new JSONModel(productSchema);
            that.getView().setModel(oProductCreateModel, "oProductCreateModel");
            that.onSearch();
        },

        onSelectCustomer: function () {
            // Assigning the controller's reference to that variable
            let that = this;
            // Displaying the Display Customer Details button on selection of any customer record
            let oDispCustBtn = that.getView().byId("idDispCust");
            if (oDispCustBtn.getVisible() === false) {
                oDispCustBtn.setVisible(true);
            }
        },

        onSearch: function () {
            let that = this;
            let ZModel = that.getOwnerComponent().getModel("ZModel");
            let sEntitySet = "/Products";
            // Getting the filters
            let oSearchModel = that.getView().getModel("oSearchModel");
            let oFilterData = oSearchModel.getData();
            let aFilters = [];
            for (let sfilter in oFilterData) {
                if (oFilterData[sfilter].trim() !== "") {
                    let oFilter = new Filter(sfilter, FilterOperator.EQ, `${oFilterData[sfilter]}`);
                    aFilters.push(oFilter);
                }
            }
            console.log(aFilters);
            if (!that.busyDialog) {
                let oBusyDialog = new BusyDialog({
                    text: "Loading Products📦..."
                })
                that.busyDialog = oBusyDialog;
            }
            that.busyDialog.open();
            ZModel.read(sEntitySet, {
                filters: aFilters,

                success: function (oData) {
                    let oProductModel = new JSONModel();
                    oProductModel.setData(oData.results);
                    that.getView().byId("idProductTable").setModel(oProductModel, "oProductModel");
                    that.getOwnerComponent().getModel("oGlobalModel").setData(oData.results);
                    let oTablePanel = that.getView().byId("idProductsPanel");
                    oTablePanel.setHeaderText(`Products (${oData.results.length})`)
                    that.busyDialog.close();
                },
                error: function (oError) {
                    console.log(oError);
                    that.busyDialog.close();
                }
            })
        },

        onReset: function () {
            let that = this;
            that.getView().getModel("oSearchModel").setData({
                ID: "",
                Name: "",
                Description: "",
                Price: "",
                Rating: ""

            });
            that.onSearch()
        },

        onEditPress: function (oEvent) {
            let that = this;
            let oBtn = oEvent.getSource();
            let aRecordCells = oBtn.getParent().getCells();
            if (oBtn.getText() === "Edit") {
                oBtn.setText("Save");
                oBtn.setIcon("sap-icon://save");
                let i = 0;
                for (let cell of aRecordCells) {
                    if (cell.getType() == "Text" && i !== 0) {
                        cell.setEditable(true);

                    }

                    i++;

                    if (i === 5) {
                        break;
                    }
                }
            } else {
                oBtn.setText("Edit");
                oBtn.setIcon("sap-icon://edit");
                let sProductId = aRecordCells[0].getValue();
                let oProductModel = that.getOwnerComponent().getModel("oGlobalModel");
                let oProductModelData = oProductModel.getData();
                let index = oBtn.getParent().getBindingContextPath().replace("/", "");
                let oProduct = oProductModelData[index];
                // let oUpdatedProduct = {
                //     ID: oProduct.ID,
                //     Name: oProduct.Name,
                //     Description: oProduct.Description,
                //     Rating: oProduct.Rating,
                //     Price: oProduct.Price
                // };
                if (!that.busyDialog) {
                    let oBusyDialog = new BusyDialog({
                        text: "Updating Product📦..."
                    })
                    that.busyDialog = oBusyDialog;
                }
                that.busyDialog.open();
                let ZModel = that.getOwnerComponent().getModel("ZModel");
                ZModel.setUseBatch(false);
                ZModel.update("/Products(" + sProductId + ")", oProduct, {
                    success: function (oData) {
                        console.log(oData);
                        that.onSearch();
                        for (let cell of aRecordCells) {
                            if (cell.getType() == "Text") {
                                cell.setEditable(false);
                            }
                        }
                        that.busyDialog.close();
                    },
                    error: function (oError) {
                        console.log(oError);
                        that.busyDialog.close();
                    }
                });
            }
        },

        onDeletePress: function (oEvent) {
            let that = this;
            let oDeleteBtn = oEvent.getSource();
            let aRecordCells = oDeleteBtn.getParent().getCells();
            let sProductId = aRecordCells[0].getValue();

            let ZModel = that.getOwnerComponent().getModel("ZModel");
            ZModel.setUseBatch(false);
            ZModel.remove("/Products(" + sProductId + ")", {
                success: function (oData) {
                    console.log(oData);
                    that.onSearch();
                },
                error: function (oError) {
                    console.log(oError);
                }
            });
        },

        onDisplayPress: function () {
            let that = this;
            let oTable = that.getView().byId("idProductTable");
            let sProductId = oTable.getSelectedContextPaths()[0].replace("/", "");
            let oRouter = that.getOwnerComponent().getRouter();
            oRouter.navTo("RouteSecondView", {
                productId: sProductId
            });
        },

        onCancelPress: function (oEvent) {
            let that = this;
            oEvent.getSource().setVisible(false);
            let oPanel = that.getView().byId("idProductsPanel");
            let oFormPanel = that.getView().byId("idFormPanel");
            let oBtn = that.getView().byId("idCreateCust");
            oBtn.setText("Create Product");
            oBtn.setIcon("sap-icon://create-form");
            oPanel.setVisible(true);
            oFormPanel.setVisible(false);
            oFormPanel.setExpanded(false);
            oFormPanel.setExpandable(false);
            that.getView().getModel("oProductCreateModel").setData({
                "ID": "",
                "Name": "",
                "Description": "",
                "ReleaseDate": null,
                "DiscontinuedDate": null,
                "Rating": "",
                "Price": ""
            });
        },

        onCreatePress: function (oEvent) {
            let that = this;
            let oBtn = oEvent.getSource();
            that.getView().byId("idCancel").setVisible(true);
            let oPanel = that.getView().byId("idProductsPanel");
            let oFormPanel = that.getView().byId("idFormPanel");
            if (oBtn.getText() === "Create Product") {
                oBtn.setText("Submit");
                oBtn.setIcon("sap-icon://save");

                let oDispCustBtn = that.getView().byId("idDispCust");
                if (oDispCustBtn.getVisible() === true) {
                    oDispCustBtn.setVisible(false);
                }

                let oProductCreateModel = that.getView().getModel("oProductCreateModel");
                let oProductCreateData = oProductCreateModel.getData();
                let oProductModel = that.getOwnerComponent().getModel("oGlobalModel");
                let oProductModelData = oProductModel.getData();
                oProductCreateData.ID = oProductModelData.length;
                that.getView().getModel("oProductCreateModel").setData(oProductCreateData);

                oPanel.setVisible(false);
                oPanel.setExpandable(true);
                oFormPanel.setVisible(true);
                oFormPanel.setExpanded(true);
                oFormPanel.setExpandable(false);
            } else {
                let oPayload = that.getView().getModel("oProductCreateModel").getData();
                if (oPayload.Name.trim() === "" || oPayload.Description.trim() === "" || oPayload.ReleaseDate.trim() === "" || oPayload.Rating.trim() === "" || oPayload.Price.trim() === "") {
                    MessageBox.error("Please provide all the required fields.");
                    return;
                }
                // if (!that.busyDialog) {
                //     let oBusyDialog = new BusyDialog({
                //         text: "Creating Product📦..."
                //     })
                //     that.busyDialog = oBusyDialog;
                // }
                // that.busyDialog.open();
                let ZModel = that.getOwnerComponent().getModel("ZModel");
                ZModel.setUseBatch(false);

                oPayload.Rating = Number(oPayload.Rating);
                // Convert ReleaseDate
                if (oPayload.ReleaseDate instanceof Date) {
                    oPayload.ReleaseDate = `/Date(${oPayload.ReleaseDate.getTime()})/`;
                }
                ZModel.create("/Products", oPayload, {
                    success: function (oData) {
                        console.log(oData);
                        that.getView().byId("idCancel").setVisible(false);
                        // that.busyDialog.close();
                        oBtn.setText("Create Product");
                        oBtn.setIcon("sap-icon://create-form");
                        oPanel.setVisible(true);
                        oFormPanel.setVisible(false);
                        oFormPanel.setExpanded(false);
                        oFormPanel.setExpandable(false);
                        that.getView().getModel("oProductCreateModel").setData({
                            "ID": "",
                            "Name": "",
                            "Description": "",
                            "ReleaseDate": null,
                            "DiscontinuedDate": null,
                            "Rating": "",
                            "Price": ""
                        });
                        that.onSearch();
                    },
                    error: function (oError) {
                        console.log(oError);
                        that.getView().byId("idCancel").setVisible(false);
                        // that.busyDialog.close();
                        that.getView().getModel("oProductCreateModel").setData({
                            "ID": that.getView().getModel("oProductCreateModel").getData().ID,
                            "Name": "",
                            "Description": "",
                            "ReleaseDate": null,
                            "DiscontinuedDate": null,
                            "Rating": "",
                            "Price": ""
                        });
                    }
                });

            }

        }
    });
});