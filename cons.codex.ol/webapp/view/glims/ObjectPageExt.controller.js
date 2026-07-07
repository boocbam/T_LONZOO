sap.ui.define([
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    'sap/m/MessageToast',
    'sap/ui/model/odata/v2/ODataModel',
], function (Filter, FilterOperator, MessageToast, ODataModelV2) {
    'use strict';

    return {
        onInit: function () {
            const oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            if (oRouter) {
                oRouter.attachRouteMatched(this.getInspectionLotBtn, this);
            }

            this.getInspectionHash();
        },

        getInspectionHash: function () {
            const sHash = sap.ui.core.routing.HashChanger.getInstance().getHash();

            const aMatch = sHash.match(/^([^(']+)\('([^']+)'\)/);

            if (aMatch) {
                this._sPath = aMatch[1];
                this._sInspectionLot = aMatch[2];
            }

            if (this._sPath !== "ZC_P2M_GLIMS_inspectionLotCert") {
                return;
            }

            if (!this._sInspectionLot) {
                console.error("No inspection lot detected!");
                return;
            }

            const oModelManifest = this.getOwnerComponent().getModel().sServiceUrl;
            const oModel = new ODataModelV2(oModelManifest);

            this._processInspectionlot(oModel, this._sInspectionLot);
        },

        getInspectionLotBtn: function (oEvent) {
            const sRouteName = oEvent.getParameter("name");

            if (sRouteName !== "ZC_P2M_GLIMS_inspectionLotCertquery") {
                return;
            }

            const oArguments = oEvent.getParameter("arguments");
            const inspectionLotCert = oArguments.keys1.replace(/^'+|'+$/g, "");

            if (!inspectionLotCert) {
                console.error("No Inspection lot Detected!");
                return;
            }

            const oModel = this.getView().getModel();

            this._processInspectionlot(oModel, inspectionLotCert);
        },

        _processInspectionlot: function (oModel, sInspectionLot) {
            const aFilter = [
                new Filter("InspectionLot", FilterOperator.EQ, sInspectionLot)
            ];

            oModel.read("/ZC_P2M_GLIMS_inspectionLotCert", {
                filters: aFilter,
                success: function (oData) {
                    let oDataResponse = oData.results[0];
                    const idPrintPdfCOAButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idPrintCoaButton");
                    const idRePrintCoaButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idRePrintCoaButton");
                    const idRePrintDispoButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idRePrintDispoButton");
                    const idMergeCoaCocButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idMergeCoaCocButton");
                    const idPrintDispoSummaryButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idPrintDispoSummaryButton");
                    const idRePrintDispoSummaryButton = this.getView().byId("zp2m.glims.inspectionlot.certificate::sap.suite.ui.generic.template.ObjectPage.view.Details::ZC_P2M_GLIMS_inspectionLotCert--action::idRePrintDispoSummaryButton");

                    if (idPrintPdfCOAButton && idRePrintCoaButton && idRePrintDispoButton && idMergeCoaCocButton && idPrintDispoSummaryButton && idRePrintDispoSummaryButton) {
                        idPrintPdfCOAButton.setVisible(oDataResponse.GenerateCoA);
                        idRePrintCoaButton.setVisible(oDataResponse.ReprintCoA);
                        idRePrintDispoButton.setVisible(oDataResponse.ReprintDispoDoc);
                        idMergeCoaCocButton.setVisible(oDataResponse.ReprintDispoAndCoaDoc);
                        idPrintDispoSummaryButton.setVisible(oDataResponse.GenerateBatchDispo);
                        idRePrintDispoSummaryButton.setVisible(oDataResponse.ReprintBatchDispoSummary);
                    } else {
                        console.error("Missing Button IDs");
                    }

                }.bind(this),
                error: function (oError) {
                    console.error("Error", oError);
                }
            });
        },

        printCoa: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/printCoa", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.printCoa.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        },

        rePrintCoa: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/rePrintCoa", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.rePrintCoa.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        },

        rePrintCoadispo: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/rePrintCoadispo", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.rePrintCoadispo.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        },

        mergeCoaCoc: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/mergeCoaCoc", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.mergeCoaCoc.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        },

        printDispo: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/printDispo", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.printDispo.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        },

        rePrintDispo: function (oEvent) {
            var oModel = this.getView().getModel();
            var oContext = oEvent.getSource().getBindingContext();
            var oInspectionLot = oModel.getProperty("InspectionLot", oContext);

            var payload = {
                InspectionLot: oInspectionLot
            }

            oModel.callFunction("/rePrintDispo", {
                method: "POST",
                urlParameters: payload,

                success: function (oData) {
                    let sBase64 = oData.rePrintDispo.PdfXstring;
                    if (!sBase64) {
                        MessageToast.show("No Certificate data received.");
                        return;
                    }
                    let aBytes = new Uint8Array(atob(sBase64).match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    let oBlob = new Blob([aBytes], { type: "application/pdf" });
                    let sUrl = URL.createObjectURL(oBlob);
                    window.open(sUrl, "_blank");
                },
                error: function (oError) {
                    let oResponse = JSON.parse(oError.responseText);
                    MessageToast.show(oResponse.error.message.value);
                }
            });
        }
    }
});
