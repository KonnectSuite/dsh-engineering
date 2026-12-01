# RecipesEditorUISetup (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/RecipesEditorUISetup.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `RecipesEditorUISetup : BaseNetLogic`
- Export methods: `Setup`
- Part 2 of 2: the class continues in the next page.

```csharp
            var durationPicker = InformationModel.MakeObject<DurationPicker>("DurationPicker");
            durationPicker.VerticalAlignment = VerticalAlignment.Center;
            durationPicker.HorizontalAlignment = HorizontalAlignment.Right;
            durationPicker.RightMargin = 100;
            durationPicker.Width = 100;

            string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
            MakeDynamicLink(durationPicker.GetVariable("Value"), aliasRelativeNodePath, index);
            panel.Add(durationPicker);

            result.Add(panel);
        }

        return result;
    }

    private Item BuildSpinbox(IUAVariable variable, List<string> browsePath)
    {
        var panel = BuildControlPanel(variable, browsePath);

        var spinbox = InformationModel.MakeObject<SpinBox>("SpinBox");
        spinbox.VerticalAlignment = VerticalAlignment.Center;
        spinbox.HorizontalAlignment = HorizontalAlignment.Right;
        spinbox.RightMargin = 100;
        spinbox.Width = 100;

        string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
        MakeDynamicLink(spinbox.GetVariable("Value"), aliasRelativeNodePath);
        panel.Add(spinbox);

        return panel;
    }

    private List<Item> BuildSpinBoxArray(IUAVariable variable, List<string> browsePath)
    {
        var result = new List<Item>();

        uint[] arrayDimensions = variable.ArrayDimensions;
        for (uint index = 0; index < arrayDimensions[0]; ++index)
        {
            var panel = BuildControlPanel(variable, browsePath, new uint[] { index });

            var spinbox = InformationModel.MakeObject<SpinBox>("SpinBox");
            spinbox.VerticalAlignment = VerticalAlignment.Center;
            spinbox.HorizontalAlignment = HorizontalAlignment.Right;
            spinbox.RightMargin = 100;
            spinbox.Width = 100;

            string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
            MakeDynamicLink(spinbox.GetVariable("Value"), aliasRelativeNodePath, index);
            panel.Add(spinbox);

            result.Add(panel);
        }

        return result;
    }

    private Item BuildTextBox(IUAVariable variable, List<string> browsePath)
    {
        var panel = BuildControlPanel(variable, browsePath);

        var textbox = InformationModel.MakeObject<TextBox>("Textbox");
        textbox.VerticalAlignment = VerticalAlignment.Center;
        textbox.HorizontalAlignment = HorizontalAlignment.Right;
        textbox.RightMargin = 100;
        textbox.Width = 100;

        string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
        MakeDynamicLink(textbox.GetVariable("Text"), aliasRelativeNodePath);
        panel.Add(textbox);

        return panel;
    }

    private List<Item> BuildTextBoxArray(IUAVariable variable, List<string> browsePath)
    {
        var result = new List<Item>();

        uint[] arrayDimensions = variable.ArrayDimensions;
        for (uint index = 0; index < arrayDimensions[0]; ++index)
        {
            var panel = BuildControlPanel(variable, browsePath, new uint[] { index });

            var textbox = InformationModel.MakeObject<TextBox>("Textbox");
            textbox.VerticalAlignment = VerticalAlignment.Center;
            textbox.HorizontalAlignment = HorizontalAlignment.Right;
            textbox.RightMargin = 100;
            textbox.Width = 100;

            string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
            MakeDynamicLink(textbox.GetVariable("Text"), aliasRelativeNodePath, index);
            panel.Add(textbox);

            result.Add(panel);
        }

        return result;
    }

    private Item BuildSwitch(IUAVariable variable, List<string> browsePath)
    {
        var panel = BuildControlPanel(variable, browsePath);

        var switchControl = InformationModel.MakeObject<Switch>("Switch");
        switchControl.VerticalAlignment = VerticalAlignment.Center;
        switchControl.HorizontalAlignment = HorizontalAlignment.Right;
        switchControl.RightMargin = 100;
        switchControl.Width = 60;

        string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
        MakeDynamicLink(switchControl.GetVariable("Checked"), aliasRelativeNodePath);
        panel.Add(switchControl);

        return panel;
    }

    private List<Item> BuildSwitchArray(IUAVariable variable, List<string> browsePath)
    {
        var result = new List<Item>();

        uint[] arrayDimensions = variable.ArrayDimensions;
        for (uint index = 0; index < arrayDimensions[0]; ++index)
        {
            var panel = BuildControlPanel(variable, browsePath, new uint[] { index });

            var switchControl = InformationModel.MakeObject<Switch>("Switch");
            switchControl.VerticalAlignment = VerticalAlignment.Center;
            switchControl.HorizontalAlignment = HorizontalAlignment.Right;
            switchControl.RightMargin = 100;
            switchControl.Width = 60;

            string aliasRelativeNodePath = MakeNodePathRelativeToAlias(browsePath);
            MakeDynamicLink(switchControl.GetVariable("Checked"), aliasRelativeNodePath, index);
            panel.Add(switchControl);

            result.Add(panel);
        }

        return result;
    }

    private static void MakeDynamicLink(IUAVariable parent, string nodePath)
    {
        var dynamicLink = InformationModel.MakeVariable<DynamicLink>("DynamicLink", FTOptix.Core.DataTypes.NodePath);
        dynamicLink.Value = nodePath;
        dynamicLink.Mode = DynamicLinkMode.ReadWrite;
        parent.Refs.AddReference(FTOptix.CoreBase.ReferenceTypes.HasDynamicLink, dynamicLink);
    }

    private static void MakeDynamicLink(IUAVariable parent, string nodePath, uint index) => MakeDynamicLink(parent, nodePath + "[" + index.ToString() + "]");

    private string MakeNodePathRelativeToAlias(List<string> browsePath) => "{" + NodePath.EscapeNodePathBrowseName(schema.BrowseName) + "}/" + BrowsePathToNodePath(browsePath);

    private static string BrowsePathToNodePath(List<string> browsePath)
    {
        if (browsePath.Count == 1)
            return NodePath.EscapeNodePathBrowseName(browsePath[0]);

        string result = "";

        for (int i = 0; i < browsePath.Count; ++i)
        {
            result += NodePath.EscapeNodePathBrowseName(browsePath[i]);
            if (i != browsePath.Count - 1)
                result += "/";
        }

        return result;
    }

    private RecipeSchema schema;
    private IUANode target;
}
```

