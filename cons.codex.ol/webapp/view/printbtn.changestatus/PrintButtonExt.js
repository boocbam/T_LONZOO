sap.ui.define(
    [
        'sap/ui/core/mvc/ControllerExtension',
        'sap/ui/model/Filter',
        'sap/ui/model/FilterOperator',
        'sap/m/MessageBox',
        'sap/ui/core/Fragment',
        'sap/ui/model/json/JSONModel',
        'sap/ui/model/odata/v2/ODataModel',
        'sap/ui/model/odata/v4/ODataModel',
        'sap/ui/core/BusyIndicator',
        'sap/m/MessageItem',
        'sap/m/MessageView',
        'sap/m/Dialog',
        'sap/m/Button'
        // ,'sap/ui/core/mvc/OverrideExecution'
    ],
    function (
        ControllerExtension, Filter, FilterOperator, MessageBox, Fragment, JSONModel, ODataModelV2, ODataModelV4, BusyIndicator, MessageItem, MessageView, Dialog, Button
        // ,OverrideExecution
    ) {
        'use strict';

        var oListofMaintOrder, activityNum;

        return ControllerExtension.extend("customer.maintorder.app.variant.PrintButtonExd", {

            //Print Object
            onPressPrint: function () {
                let sTable = this.getView().byId("i2d.eam.order.manages1::sap.suite.ui.generic.template.ListReport.view.ListReport::C_ObjPgMaintOrder--responsiveTable");
                let sSelectedItems = sTable.getSelectedItems();
                let sSelectedRows = sSelectedItems.map(item => item.getBindingContext().getObject());
                let oListofMaintOrder = sSelectedRows.map((row) => row.MaintenanceOrder);

                this.getMaintOrderPDF(oListofMaintOrder);
            },

            getMaintOrderPDF: function (oListofMaintOrder) {
                let oModel = new ODataModelV2("/sap/opu/odata/sap/ZUI_A2R_AUDITTRAIL_PRINT/");
                let aFilters = [];

                oListofMaintOrder.forEach((sMaintOrder) => {
                    aFilters.push(new Filter("MaintOrder", FilterOperator.EQ, sMaintOrder));
                });

                let aFiltersAll = new Filter({
                    filters: aFilters,
                    and: false
                })

                oModel.read("/PrintOrder", {
                    filters: [aFiltersAll],
                    success: function (oResponse) {
                        let oDataResponse = oResponse.results;

                        oDataResponse.forEach((oItem) => {
                            let sB64PDF = oItem.PDFData;
                            let oBlob = new Blob([Uint8Array.from(atob(sB64PDF), c => c.charCodeAt(0))], { type: 'application/pdf' });
                            let urlPDF = URL.createObjectURL(oBlob);
                            window.open(urlPDF, "_blank");
                        });

                    }.bind(this),
                    error: function (oError) { }
                });
            },
            //Print Object

            //Change User Status Object
            onOpenChangeStatusDialog: async function (StatusBtn) {
                BusyIndicator.show();
                if (!this._oCreateOP) {
                    this._oCreateOP = sap.ui.xmlfragment(
                        this.getView().getId(),
                        "customer.maintorder.app.variant.changes.fragments.dialogs.DialogMassStatusChange", this

                    ); this.getView().addDependent(this._oCreateOP);
                }

                if (StatusBtn === "orderTable") {
                    await this.getStatusDataForOrdersWithNum();
                    await this.getStatusDataForOrdersWithOutNum();
                    this.getSelectedRowOrders();
                    activityNum = "0000";
                }

                this.onSetChangeStatusDialog();
                this._oCreateOP.open();
                BusyIndicator.hide();
            },

            onCloseChangeStatusDialog: function () {
                if (this._oCreateOP) {
                    this._oCreateOP.close();
                }
            },

            onSetChangeStatusDialog: function () {
                var oRBG = this.getView().byId("rbgStatusType");
                var oMultipleCB = this.getView().byId("idMultipleCB");
                var oSingleRB = this.getView().byId("idRadioBtn");
                var oOutputStatus = this.getView().byId("idSelectOutputStatus");

                if (oRBG && oMultipleCB && oSingleRB) {
                    oRBG.setSelectedIndex(0);
                    oMultipleCB.setVisible(false);
                    oOutputStatus.setVisible(false);
                    oSingleRB.setVisible(true);
                }

                this.onClearSelectedStatusCB();
                this.onClearSelectedRB();
            },

            onClearSelectedStatusCB: function () {
                var oVBox = this.getView().byId("idMultipleCB");
                var aItems = oVBox.getItems();

                aItems.forEach(function (oItem) {
                    oItem.setSelected(false);

                });
            },

            onClearSelectedRB: function () {
                var oRBG = this.getView().byId("rbgStatusData");
                oRBG.setSelectedIndex(-1);
            },

            onSetWithOutNumber: function () {
                var oRBG = this.getView().byId("rbgOutputStatus");
                oRBG.setSelectedIndex(0);
            },

            onSelectStatusType: function (oEvent) {
                var iSelectedIndex = oEvent.getParameter("selectedIndex");
                var oMultipleCB = this.getView().byId("idMultipleCB");
                var oSingleRB = this.getView().byId("idRadioBtn");
                var oOutputStatus = this.getView().byId("idSelectOutputStatus");

                if (iSelectedIndex === 0) {
                    // Status w/ Number selected
                    oMultipleCB.setVisible(false);
                    oOutputStatus.setVisible(false);
                    oSingleRB.setVisible(true);
                    this.onClearSelectedRB();
                } else {
                    // Status w/o Number selected
                    oMultipleCB.setVisible(true);
                    oOutputStatus.setVisible(true);
                    oSingleRB.setVisible(false);
                    this.onClearSelectedStatusCB();
                    this.onSetWithOutNumber();

                }
            },

            getStatusDataForOrdersWithNum: function () {
                let oModel = new ODataModelV2("/sap/opu/odata/sap/ZUI_A2R_MSSCHNGUSERSTAT/");
                let aFilters = [];
                aFilters.push(new Filter("HasStatusNumber", FilterOperator.EQ, "X"));

                return new Promise((resolve, reject) => {
                    oModel.read("/OrderStatuses", {
                        filters: aFilters,
                        success: function (oResponse) {
                            let oDataResponse = oResponse.results;
                            let oModelOrders = new JSONModel(oDataResponse);
                            this.getView().setModel(oModelOrders, "StatusDataWithNum");
                            resolve();
                        }.bind(this),
                        error: function (oError) {
                            console.error("Error loading StatusDataWithNum:", oError);
                            reject(oError);
                        }
                    });
                });
            },

            getStatusDataForOrdersWithOutNum: function () {
                let oModel = new ODataModelV2("/sap/opu/odata/sap/ZUI_A2R_MSSCHNGUSERSTAT/");
                let aFilters = [];
                aFilters.push(new Filter("HasStatusNumber", FilterOperator.EQ, ""));

                return new Promise((resolve, reject) => {
                    oModel.read("/OrderStatuses", {
                        filters: aFilters,
                        success: function (oResponse) {
                            let oDataResponse = oResponse.results;
                            var oModelOrders = new JSONModel(oDataResponse);
                            this.getView().setModel(oModelOrders, "StatusDataWithOutNum");
                            resolve();
                        }.bind(this),
                        error: function (oError) {
                            console.error("Error loading StatusDataWithNum:", oError);
                            reject(oError);
                        }
                    });
                });
            },

            getSelectedRowOrders: function () {
                let sTable = this.getView().byId("i2d.eam.order.manages1::sap.suite.ui.generic.template.ListReport.view.ListReport::C_ObjPgMaintOrder--responsiveTable");
                let sSelectedItems = sTable.getSelectedItems();
                let sSelectedRows = sSelectedItems.map(item => item.getBindingContext().getObject());
                oListofMaintOrder = sSelectedRows.map((row) => row.MaintenanceOrder);
            },

            submitMassStatus: function (oListofMaintOrder) {
                const oMessageManager = sap.ui.getCore().getMessageManager();

                let oModel = new ODataModelV4({
                    serviceUrl: "/sap/opu/odata4/sap/zapi_a2r_mass_stat_chg/srvd_a2x/sap/zsd_a2r_mass_stat_chg/0001/",
                    synchronizationMode: "None"
                });

                var oGroup = this.getView().byId("rbgStatusType");
                var indexMainRB = oGroup.getSelectedIndex();

                let getRBKey = this.getView().byId("rbgStatusData");
                let iSelectedIndexWNum = getRBKey.getSelectedIndex();

                if (indexMainRB === 0) {
                    if (iSelectedIndexWNum !== -1) {
                        let oSelectedButton = getRBKey.getButtons()[iSelectedIndexWNum];
                        let oContext = oSelectedButton.getBindingContext("StatusDataWithNum");
                        var sKeyUserStatus = oContext.getProperty("UserStatus");
                        var setStatusAction = "";
                    }
                    if (!sKeyUserStatus) {
                        MessageBox.information("Please select a status.");
                        return;
                    }
                }

                if (indexMainRB === 1) {
                    let getOutputStatusIndex = this.getView().byId("rbgOutputStatus").getSelectedIndex();
                    var setStatusAction = (getOutputStatusIndex === 0) ? "S" : "R";

                    let getCBKey = this.getView().byId("idMultipleCB");
                    let aItems = getCBKey.getItems();
                    var sKeyUserStatusArray = [];

                    aItems.forEach(function (oCheckBox) {
                        if (oCheckBox.getSelected()) {
                            var oContext = oCheckBox.getBindingContext("StatusDataWithOutNum");
                            var oData = oContext.getObject();

                            sKeyUserStatusArray.push(oData.UserStatus);
                        }
                    });

                    if (sKeyUserStatusArray.length === 0) {
                        MessageBox.information("Please select one or more statuses.");
                        return;
                    }

                    var sKeyUserStatus = sKeyUserStatusArray.join(",");
                }

                let aPromises = [];

                oMessageManager.removeAllMessages();

                const aFormattedMessages = [];

                oListofMaintOrder.forEach(orderId => {
                    let sPath = `/ZR_A2R_USRSTAT_CHG(OrderID='${orderId}',Activity='${activityNum}')/com.sap.gateway.srvd_a2x.zsd_a2r_mass_stat_chg.v0001.massUpdateStatus(...)`;
                    let oAction = oModel.bindContext(sPath);

                    oAction.setParameter("NewStatus", sKeyUserStatus);
                    oAction.setParameter("StatusAction", setStatusAction);

                    let pExecution = oAction.execute()

                    aPromises.push(pExecution);
                });

                Promise.allSettled(aPromises)
                    .then(() => {
                        this._oCreateOP.close();

                        const aBackendMessages = oMessageManager.getMessageModel().getData();
                        const oTableUpdate = this.getView().byId("i2d.eam.order.manages1::sap.suite.ui.generic.template.ListReport.view.ListReport::C_ObjPgMaintOrder--responsiveTable");
                        const oSeen = new Set();

                        aBackendMessages.forEach(msg => {
                            const sKey = msg.type + msg.message;

                            if (!oSeen.has(sKey)) {
                                oSeen.add(sKey);

                                aFormattedMessages.push({
                                    type: msg.type,
                                    title: msg.message,
                                    description: ""
                                });
                            }
                        });

                        this._openMessageDialog(aFormattedMessages);
                        oTableUpdate.getBinding("items").refresh();
                    });
            },

            _openMessageDialog: function (aMessages) {
                const oModelMsgScs = new JSONModel({
                    messages: aMessages
                });

                if (!this._oMessageDialog) {
                    const oMessageTemplate = new MessageItem({
                        type: "{type}",
                        title: "{title}",
                        description: "{description}"
                    });

                    const oMessageView = new MessageView({
                        items: {
                            path: "/messages",
                            template: oMessageTemplate
                        }
                    });

                    this._oMessageDialog = new Dialog({
                        title: "Processing Result",
                        contentWidth: "400px",
                        contentHeight: "400px",
                        resizable: true,
                        draggable: true,
                        verticalScrolling: false,
                        content: oMessageView,
                        beginButton: new Button({
                            text: "Close",
                            press: function () {
                                this._oMessageDialog.close();
                            }.bind(this)
                        })
                    });

                    this.getView().addDependent(this._oMessageDialog);
                }

                this._oMessageDialog.setModel(oModelMsgScs);
                this._oMessageDialog.open();
            },

            onSubmitCreateOP: function () {
                const oGroup = this.getView().byId("rbgStatusType");
                const indexMainRB = oGroup.getSelectedIndex();
                const getRBKey = this.getView().byId("rbgStatusData");
                const iSelectedIndexWNum = getRBKey.getSelectedIndex();
                const getCBKey = this.getView().byId("idMultipleCB");
                const aItems = getCBKey.getItems ? getCBKey.getItems() : [];
                const aSelectedItems = aItems.filter(oItem => oItem.getSelected());

                if (indexMainRB === 0) {
                    if (iSelectedIndexWNum === -1) {
                        MessageBox.information("Please select a status.");
                        return;
                    }
                }

                if (indexMainRB === 1) {
                    if (aSelectedItems.length === 0) {
                        MessageBox.information("Please select one or more statuses.");
                        return;
                    }
                }

                MessageBox.confirm("Are you sure you want to submit the selected status(es)?", {
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                    emphasizedAction: MessageBox.Action.OK,
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.OK) {
                            this.submitMassStatus(oListofMaintOrder);
                        }
                    }.bind(this),
                });
            },

            setChangeStatusBtn: function () {
                const oOrderTable = this.getView().byId("i2d.eam.order.manages1::sap.suite.ui.generic.template.ListReport.view.ListReport::C_ObjPgMaintOrder--responsiveTable");

                if (!oOrderTable) return;

                oOrderTable.attachSelectionChange(() => {
                    const oOrderSelectedItems = oOrderTable.getSelectedItems();

                    this.byId("idChangeStatus").setEnabled(oOrderSelectedItems.length > 0);
                });
            },
            //Change User Status Object

            // metadata: {
            // 	// extension can declare the public methods
            // 	// in general methods that start with "_" are private
            // 	methods: {
            // 		publicMethod: {
            // 			public: true /*default*/ ,
            // 			final: false /*default*/ ,
            // 			overrideExecution: OverrideExecution.Instead /*default*/
            // 		},
            // 		finalPublicMethod: {
            // 			final: true
            // 		},
            // 		onMyHook: {
            // 			public: true /*default*/ ,
            // 			final: false /*default*/ ,
            // 			overrideExecution: OverrideExecution.After
            // 		},
            // 		couldBePrivate: {
            // 			public: false
            // 		}
            // 	}
            // },
            // // adding a private method, only accessible from this controller extension
            // _privateMethod: function() {},
            // // adding a public method, might be called from or overridden by other controller extensions as well
            // publicMethod: function() {},
            // // adding final public method, might be called from, but not overridden by other controller extensions as well
            // finalPublicMethod: function() {},
            // // adding a hook method, might be called by or overridden from other controller extensions
            // // override these method does not replace the implementation, but executes after the original method
            // onMyHook: function() {},
            // // method public per default, but made private via metadata
            // couldBePrivate: function() {},
            // // this section allows to extend lifecycle hooks or override public methods of the base controller
            override: {
                // 	/**
                // 	 * Called when a controller is instantiated and its View controls (if available) are already created.
                // 	 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
                // 	 * @memberOf customer.maintorder.app.variant.PrintButtonExd
                // 	 */
                onInit: function () {
                    this.setChangeStatusBtn();
                },
                // 	/**
                // 	 * Similar to onAfterRendering, but this hook is invoked before the controller's View is re-rendered
                // 	 * (NOT before the first rendering! onInit() is used for that one!).
                // 	 * @memberOf customer.maintorder.app.variant.PrintButtonExd
                // 	 */
                // 	onBeforeRendering: function() {
                // 	},
                // 	/**
                // 	 * Called when the View has been rendered (so its HTML is part of the document). Post-rendering manipulations of the HTML could be done here.
                // 	 * This hook is the same one that SAPUI5 controls get after being rendered.
                // 	 * @memberOf customer.maintorder.app.variant.PrintButtonExd
                // 	 */
                // 	onAfterRendering: function() {
                // 	},
                // 	/**
                // 	 * Called when the Controller is destroyed. Use this one to free resources and finalize activities.
                // 	 * @memberOf customer.maintorder.app.variant.PrintButtonExd
                // 	 */
                // 	onExit: function() {
                // 	},
                // 	// override public method of the base controller
                // 	basePublicMethod: function() {
                // 	}
            }
        });
    }
);
