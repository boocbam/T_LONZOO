sap.ui.define([
    "sap/ui/core/mvc/ControllerExtension",
    "ztstvsciatt/ext/fragment/Attachment"
], function (ControllerExtension, Attachment) {
    "use strict";

    return ControllerExtension.extend("ztstvsciatt.ext.controller.ObjectAttachmentExt", {
        override: {
            onInit: function () {
                var oUIModel = this.base.getView().getModel("ui");

                oUIModel.bindProperty("/editMode").attachChange(function (oEvent) {
                    var sMode = oEvent.getSource().getValue();

                    var sModeVar = sMode === "Editable" ? "C" : "D";

                    if (sMode === "Editable") {
                        var oAttachmentComponent = Attachment.getAttachmentComponent();
                        var sObjectType = oAttachmentComponent.getObjectType();
                        var sObjectKey = oAttachmentComponent.getObjectKey();

                        oAttachmentComponent.setMode(sModeVar);
                        oAttachmentComponent.setObjectType(sObjectType);
                        oAttachmentComponent.setObjectKey(sObjectKey);
                    }
                });
            },

            editFlow: {
                onAfterSave: function () {
                    var _this = this;
                    var sMode = _this.base.getView().getModel("ui").getProperty("/editMode");

                    var sModeVar = sMode === "Display" ? "D" : "C";

                    return new Promise(function (resolve, reject) {
                        var oAttachmentComponent = Attachment.getAttachmentComponent();
                        var sObjectType = oAttachmentComponent.getObjectType();
                        var sObjectKey = oAttachmentComponent.getObjectKey();

                        oAttachmentComponent.refresh(sModeVar, sObjectType, sObjectKey, undefined, undefined, undefined, undefined, undefined, function () {
                            resolve();
                        }.bind(_this));
                    });
                }
            }
        },

    });
});